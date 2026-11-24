import crypto from "crypto";
import { pool } from "../db/index.js";

export const requireSession = async (req, res, next) => {
    try {
        const { sessionToken } = req.params;

        if (!sessionToken) {
            return res.status(400).json({
                message: "Session token is required",
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(sessionToken)
            .digest("hex");

        const result = await pool.query(
            `
            SELECT journey_id
            FROM session_access_tokens
            WHERE token_hash = $1
              AND revoked_at IS NULL
            LIMIT 1
            `,
            [sessionToken]
        );

        if (!result.rows.length) {
            return res.status(401).json({
                message: "Invalid or expired session token",
            });
        }

        req.journeyId = result.rows[0].journey_id;

        next();
    } catch (error) {
        console.error("Session authentication failed:", error);

        res.status(500).json({
            message: "Failed to authenticate session",
        });
    }
};