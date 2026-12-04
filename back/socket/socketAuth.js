import crypto from 'node:crypto';
import { pool } from '../db/index.js';
import { verifyPlatformUser } from '../middlewares/auth.js';

export const authenticateSocket = async (socket, next) => {
    try {
        const {
            platformToken,
            sessionToken,
        } = socket.handshake.auth || {};

        // Admin or Coach
        if (platformToken) {
            const user = await verifyPlatformUser(platformToken);

            if (!user || !['ADMIN', 'COACH'].includes(user.role)) {
                return next(new Error('Unauthorized'));
            }

            socket.data.user = user;

            return next();
        }

        // Client
        if (sessionToken) {
            const tokenHash = crypto
                .createHash('sha256')
                .update(sessionToken)
                .digest('hex');

            const result = await pool.query(
                `
                SELECT
                    sat.journey_id AS "journeyId",
                    j.client_id AS "clientId"
                FROM session_access_tokens sat
                INNER JOIN journeys j
                    ON j.id = sat.journey_id
                WHERE sat.token_hash = $1
                LIMIT 1
                `,
                [sessionToken]
            );

            if (!result.rows.length) {
                return next(new Error('Unauthorized'));
            }

            socket.data.client = result.rows[0];

            return next();
        }

        next(new Error('Authentication required'));
    } catch (error) {
        console.error('Socket authentication error:', error);

        next(new Error('Authentication failed'));
    }
};