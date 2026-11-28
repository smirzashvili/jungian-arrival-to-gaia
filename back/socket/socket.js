import crypto from 'crypto';
import { pool } from '../db/index.js';
import { uploadCoinToR2, uploadPdfToR2 } from '../utils/r2.js';

const initializeSocket = (io) => {
    io.use(async (socket, next) => {
        try {
            const { sessionToken } = socket.handshake.auth;

            if (!sessionToken) {
                return next(new Error('Session token required'));
            }

            const tokenHash = crypto
                .createHash('sha256')
                .update(sessionToken)
                .digest('hex');

            const result = await pool.query(
                `SELECT journey_id
                FROM session_access_tokens
                WHERE token_hash = $1
                AND revoked_at IS NULL
                LIMIT 1`,
                [sessionToken]
            );

            if (!result.rows.length) {
                return next(new Error('Invalid session token'));
            }

            socket.data.journeyId = result.rows[0].journey_id;
            next();
        } catch (error) {
            console.error('Socket authentication failed:', error);
            next(new Error('Socket authentication failed'));
        }
    });


    io.on('connection', (socket) => {
        const journeyId = socket.data.journeyId;
        const room = `journey:${journeyId}`;

        const routeStepMap = [
            {
                path: '/coin-stages',
                step: 'COIN_SELECTION',
            },
            {
                path: '/coin-stage-info/',
                step: 'INTRODUCING_GODDESES',
            },
            {
                path: '/coin-generation',
                step: 'COIN_GENERATION',
            },
            {
                path: '/qa',
                step: 'FINAL_FORM',
            },
        ];

        const updateJourneyStep = async (route) => {
            console.log(route);

            const normalizedRoute = route.startsWith('../')
                ? route.replace('../', '/')
                : route;

            const matchedRoute = routeStepMap.find(({ path }) =>
                normalizedRoute === path ||
                normalizedRoute.startsWith(path)
            );

            if (!matchedRoute) {
                throw new Error(`Invalid journey route: ${route}`);
            }

            console.log({
                route,
                matchedRoute,
                valueToSave: matchedRoute?.step,
            });

            await pool.query(
                `UPDATE journeys
                SET current_step = $2,
                    updated_at = NOW()
                WHERE id = $1`,
                [journeyId, matchedRoute.step]
            );
        };

        socket.join(room);

        console.log(`Socket connected to ${room}`);

        // Open the coin selection modal on both devices.
        socket.on('stage:modal:open', async ({ stageNumber } = {}, callback) => {
            try {
                if (stageNumber < 0 || stageNumber > 9) {
                    return callback?.({
                        success: false,
                        message: 'Invalid stage number',
                    });
                }

                const result = await pool.query(
                    `
                    SELECT selected_coin_id, status
                    FROM journey_stages
                    WHERE journey_id = $1
                    AND stage_number = $2
                    `,
                    [journeyId, stageNumber]
                );

                if (!result.rowCount) {
                    return callback?.({
                        success: false,
                        message: 'Stage not found',
                    });
                }

                const stage = result.rows[0];

                // if (stage.status === 'LOCKED') {
                //     return callback?.({
                //         success: false,
                //         message: 'Stage is locked',
                //     });
                // }

                // No coin selected: open coin selection modal
                if (stage.selected_coin_id === null) {
                    io.to(room).emit('stage:modal:open', {
                        stageNumber,
                    });
                } else {
                    // Coin already selected: show stage action
                    io.to(room).emit('stage:action:open', {
                        stageNumber,
                    });
                }

                callback?.({
                    success: true,
                    stageNumber,
                    selectedCoinId: stage.selected_coin_id,
                });

            } catch (error) {
                console.error('Failed to check selected coin:', error);

                callback?.({
                    success: false,
                    message: 'Failed to check stage',
                });
            }
        });

        // Close the modal on both devices.
        socket.on('stage:modal:close', () => {
            io.to(room).emit('stage:modal:close');
        });

        // Synchronize a selected or deselected coin.
        socket.on('stage:coin:selected',
            async ({ stageNumber, coinId } = {}, callback) => {
                try {
                    if (
                        (stageNumber < 0 ||
                            stageNumber > 9) &&
                            (
                                coinId !== null &&
                                (
                                    typeof coinId !== 'string' ||
                                    !coinId.trim()
                                )
                            )
                    ) {
                        return callback?.({
                            success: false,
                            message: 'Invalid stage number or coin ID',
                        });
                    }
                        
                    const result = await pool.query(
                        `UPDATE journey_stages
                        SET selected_coin_id = $3
                        WHERE journey_id = $1
                        AND stage_number = $2
                        AND status = 'LOCKED'
                        RETURNING selected_coin_id`,
                        [journeyId, stageNumber, coinId]
                    );
                    
                    if (!result.rowCount) {
                        return callback?.({
                            success: false,
                            message: 'Stage not found or is locked',
                        });
                    }

                    const selectedCoinId = result.rows[0].selected_coin_id;

                    // Broadcast only after successful database update
                    io.to(room).emit('stage:coin:selected', {
                        stageNumber,
                        coinId: selectedCoinId,
                    });

                    callback?.({
                        success: true,
                        stageNumber,
                        coinId: selectedCoinId,
                    });

                } catch (error) {
                    console.error('Failed to save selected coin:', error);

                    callback?.({
                        success: false,
                        message: 'Failed to save selected coin',
                    });
                }
            }
        );

        socket.on('journey:navigate', async ({ currentStep, route, state } = {}, callback) => {
            try {
                await updateJourneyStep(route);

                io.to(room).emit('journey:navigate', {
                    currentStep,
                    route,
                    state
                });
            } catch (error) {
                console.error('Navigation sync failed:', error);
            }
        });

        socket.on('journey:progress', async ({
            stageNumber,
            stepIndex,
            audioStepIndex,
        } = {}, callback) => {
            try {
                if (
                    !Number.isInteger(stageNumber) ||
                    stageNumber < 0 ||
                    stageNumber > 9 ||
                    !Number.isInteger(stepIndex) ||
                    stepIndex < 1 ||
                    stepIndex > 4 ||
                    !Number.isInteger(audioStepIndex) ||
                    audioStepIndex < 1 ||
                    audioStepIndex > 3
                ) {
                    return callback?.({
                        success: false,
                        message: 'Invalid progress data',
                    });
                }

                const result = await pool.query(
                    `UPDATE journey_stages
                    SET step_index = $3,
                        audio_step_index = $4
                    WHERE journey_id = $1
                    AND stage_number = $2
                    RETURNING step_index, audio_step_index`,
                    [journeyId, stageNumber, stepIndex, audioStepIndex]
                );

                if (!result.rowCount) {
                    return callback?.({
                        success: false,
                        message: 'Stage not found or locked',
                    });
                }

                socket.to(room).emit('journey:progress', {
                    stageNumber,
                    stepIndex,
                    audioStepIndex,
                });

                callback?.({ success: true });

            } catch (error) {
                console.error('Failed to save journey progress:', error);

                callback?.({
                    success: false,
                    message: 'Failed to save progress',
                });
            }
        });

        socket.on('video:screen', async ({ stageNumber, stepIndex } = {}) => {
            if (
                !Number.isInteger(stageNumber) ||
                stageNumber < 0 ||
                stageNumber > 9 ||
                ![1, 3].includes(stepIndex)
            ) {
                return;
            }

            socket.to(room).emit('video:screen', {
                stageNumber,
                stepIndex,
            });
        });

        socket.on('video:control', ({ videoId, action, currentTime } = {}) => {
            try {
                const validActions = ['play', 'pause', 'replay', 'seek'];

                if (
                    typeof videoId !== 'string' ||
                    !validActions.includes(action) ||
                    !Number.isFinite(currentTime) ||
                    currentTime < 0
                ) {
                    return;
                }

                // Synchronize with the other device only.
                socket.to(room).emit('video:control', {
                    videoId,
                    action,
                    currentTime,
                });
            } catch (error) {
                console.error('Video synchronization failed:', error);
            }
        });

        socket.on('coin:generation:input', ({ x1, x2 } = {}) => {
            socket.to(room).emit('coin:generation:input', { x1, x2 });
        });

        socket.on('coin:generation:started', () => {
            socket.to(room).emit('coin:generation:started');
        });

        socket.on('coin:generation:completed', async ({ imageUrl } = {}, callback) => {
            if (typeof imageUrl !== 'string') {
                return;
            }

            const permanentImageUrl = await uploadCoinToR2(imageUrl);

            await pool.query(
                `INSERT INTO generated_coins (journey_id, file_url)
                VALUES ($1, $2)
                ON CONFLICT (journey_id)
                DO UPDATE SET
                    file_url = EXCLUDED.file_url,
                    created_at = NOW()`,
                [journeyId, permanentImageUrl]
            );

            // Send permanent URL to the other device
            socket.to(room).emit('coin:generation:completed', {
                imageUrl: permanentImageUrl,
            });

            socket.to(room).emit('coin:generation:completed', { imageUrl: permanentImageUrl });

            callback?.({
                success: true,
                imageUrl: permanentImageUrl,
            });
        });

        socket.on('coin:generation:failed', () => {
            socket.to(room).emit('coin:generation:failed');
        });

        socket.on('disconnect', () => {
            console.log(`Socket disconnected from ${room}`);
        });

        socket.on('final:input', ({ formData, clientName } = {}) => {
            socket.to(room).emit('final:input', {
                formData,
                clientName,
            });
        });

        socket.on('final:screen', ({ hasDone } = {}) => {
            if (typeof hasDone !== 'boolean') return;

            socket.to(room).emit('final:screen', { hasDone });
        });

        socket.on('final:pdf:save', async ({ pdfBase64 } = {}, callback) => {
            try {
                if (!pdfBase64 || typeof pdfBase64 !== 'string') {
                    throw new Error('Invalid PDF data');
                }

                const pdfBuffer = Buffer.from(pdfBase64, 'base64');

                const pdfUrl = await uploadPdfToR2(pdfBuffer);

                await pool.query(
                    `INSERT INTO generated_pdfs (journey_id, file_url)
                    VALUES ($1, $2)
                    ON CONFLICT (journey_id)
                    DO UPDATE SET
                        file_url = EXCLUDED.file_url,
                        created_at = NOW()`,
                    [journeyId, pdfUrl]
                );

                // Mark the journey as completed.
                await pool.query(
                    `UPDATE journeys
                    SET status = 'COMPLETED',
                        completed_at = NOW()
                    WHERE id = $1`,
                    [journeyId]
                );

                socket.to(room).emit('final:pdf:completed', { pdfUrl });

                callback?.({
                    success: true,
                    pdfUrl,
                });

            } catch (error) {
                console.error('PDF saving failed:', error);

                callback?.({
                    success: false,
                    message: 'Failed to save PDF.',
                });
            }
        });
    });
};

export default initializeSocket;