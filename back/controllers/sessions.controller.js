import crypto from 'crypto';
import { pool } from '../db/index.js';

export const validateSessionToken = async (req, res) => {
    const { sessionToken } = req.params;

    if (!sessionToken) {
        return res.status(400).json({
            valid: false,
            message: 'Session token is required',
        });
    }

    try {
        const result = await pool.query(
            `
            SELECT
                sat.id,
                sat.journey_id
            FROM session_access_tokens sat
            WHERE sat.token_hash = $1
                AND sat.revoked_at IS NULL
            LIMIT 1
            `,
            [sessionToken]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                valid: false,
                message: 'Invalid or expired session token',
            });
        }

        res.json({
            valid: true,
            journeyId: result.rows[0].journey_id,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            valid: false,
            message: 'Failed to validate session',
        });
    }
};

const loadState = async (db, journeyId) => {
    const journey = (await db.query(
        `SELECT id, status, current_stage, current_step
         FROM journeys WHERE id = $1`,
        [journeyId]
    )).rows[0];

    const stages = (await db.query(
        `SELECT stage_number, status, current_step, selected_coin_id, step_index, audio_step_index
         FROM journey_stages
         WHERE journey_id = $1
         ORDER BY stage_number`,
        [journeyId]
    )).rows;

    const coin = (await db.query(
        `SELECT file_url FROM generated_coins
         WHERE journey_id = $1
         ORDER BY created_at DESC LIMIT 1`,
        [journeyId]
    )).rows[0];

    // const coinSelections = (await db.query(
    //     `SELECT stage_number, coin_id
    //      FROM stage_coin_selections
    //      WHERE journey_id = $1`,
    //     [journeyId]
    // )).rows;

    return {
        journeyId: journey.id,
        status: journey.status,
        currentStage: journey.current_stage,
        currentStep: journey.current_step,
        stages: stages.map((s) => ({
            stageNumber: s.stage_number,
            status: s.status,
            currentStep: s.current_step,
            selectedCoinId: s.selected_coin_id,
            stepIndex: s.step_index,
            audioStepIndex: s.audio_step_index,
        })),
        completedStages: stages
            .filter((s) => s.status === 'COMPLETED')
            .map((s) => s.stage_number),
        generatedCoinSrc: coin?.file_url ?? null,
        // stageCoinSelections: coinSelections.map((selection) => ({
        //     stageNumber: selection.stage_number,
        //     coinId: selection.coin_id,
        // })),
    };
};

export const getSessionState = async (req, res) => {
    try {
        let a =await loadState(pool, req.journeyId)
        console.log(a)
        res.json(await loadState(pool, req.journeyId));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to load session state' });
    }
};

export const completeStage = async (req, res) => {
    const stageNumber = Number(req.params.stageNumber);

    if (!Number.isInteger(stageNumber) || stageNumber < 1 || stageNumber > 10) {
        return res.status(400).json({ message: 'Invalid stage number' });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Lock the journey row so double-clicks / two tabs can't race
        await client.query(
            `SELECT id FROM journeys WHERE id = $1 FOR UPDATE`,
            [req.journeyId]
        );

        const { rows } = await client.query(
            `SELECT status FROM journey_stages
             WHERE journey_id = $1 AND stage_number = $2`,
            [req.journeyId, stageNumber]
        );

        if (!rows.length) {
            await client.query('ROLLBACK');
            return res.status(404).json({ message: 'Stage not found' });
        }

        if (rows[0].status === 'LOCKED') {
            await client.query('ROLLBACK');
            return res.status(409).json({ message: 'Stage is locked' });
        }

        // Idempotent: completing an already-completed stage is a no-op
        if (rows[0].status !== 'COMPLETED') {
            await client.query(
                `UPDATE journey_stages
                 SET status = 'COMPLETED'
                 WHERE journey_id = $1 AND stage_number = $2`,
                [req.journeyId, stageNumber]
            );

            if (stageNumber < 10) {
                await client.query(
                    `UPDATE journey_stages
                     SET status = 'AVAILABLE'
                     WHERE journey_id = $1 AND stage_number = $2 AND status = 'LOCKED'`,
                    [req.journeyId, stageNumber + 1]
                );
                await client.query(
                    `UPDATE journeys
                     SET current_stage = $2, current_step = 'COIN_SELECTION'
                     WHERE id = $1`,
                    [req.journeyId, stageNumber + 1]
                );
            } else {
                await client.query(
                    `UPDATE journeys SET current_step = 'COIN_GENERATION' WHERE id = $1`,
                    [req.journeyId]
                );
            }
        }

        const state = await loadState(client, req.journeyId);
        await client.query('COMMIT');
        res.json(state);
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ message: 'Failed to complete stage' });
    } finally {
        client.release();
    }
};

// Lets the client save "where am I" mid-stage / after the stages (coin generation, Q&A)
export const saveProgress = async (req, res) => {
    const { currentStep } = req.body;

    if (!VALID_STEPS.includes(currentStep)) {
        return res.status(400).json({ message: 'Invalid step' });
    }

    try {
        await pool.query(
            `UPDATE journeys SET current_step = $2 WHERE id = $1`,
            [req.journeyId, currentStep]
        );
        res.json(await loadState(pool, req.journeyId));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to save progress' });
    }
};