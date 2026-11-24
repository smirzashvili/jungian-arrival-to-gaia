import crypto from 'crypto';
import { pool } from '../db/index.js';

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

        socket.join(room);

        console.log(`Socket connected to ${room}`);

        // Open the coin selection modal on both devices.
        socket.on('stage:modal:open', ({ stageNumber } = {}) => {
            if (!Number.isInteger(stageNumber) ||
                stageNumber < 1 ||
                stageNumber > 10) {
                return;
            }

            io.to(room).emit('stage:modal:open', { stageNumber });
        });

        // Close the modal on both devices.
        socket.on('stage:modal:close', () => {
            io.to(room).emit('stage:modal:close');
        });

        // Synchronize a selected or deselected coin.
        socket.on('stage:coin:selected', ({ stageNumber, coinId } = {}) => {
            if (
                !Number.isInteger(stageNumber) ||
                stageNumber < 1 ||
                stageNumber > 10 ||
                (coinId !== null &&
                    (typeof coinId !== 'string' || !coinId.trim()))
            ) {
                return;
            }

            io.to(room).emit('stage:coin:selected', {
                stageNumber,
                coinId,
            });
        });

        socket.on('disconnect', () => {
            console.log(`Socket disconnected from ${room}`);
        });
    });
};

export default initializeSocket;