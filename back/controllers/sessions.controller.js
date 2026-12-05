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
        res.json(await loadState(pool, req.journeyId));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to load session state' });
    }
};