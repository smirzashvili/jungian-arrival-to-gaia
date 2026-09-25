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