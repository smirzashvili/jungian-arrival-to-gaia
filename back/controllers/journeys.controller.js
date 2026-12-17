import crypto from 'crypto';
import { pool } from '../db/index.js';
import { deleteFromR2 } from '../utils/r2.js';

export const createJourney = async (req, res) => {
    const { firstName, lastName } = req.body;

    if (!firstName || !lastName) {
        return res.status(400).json({
            message: 'First name and last name are required',
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Create client
        const clientResult = await client.query(
            `
            INSERT INTO clients (
                first_name,
                last_name
            )
            VALUES ($1, $2)
            RETURNING id, first_name, last_name
            `,
            [firstName, lastName]
        );

        const createdClient = clientResult.rows[0];

        const coachId = req.user.role === 'COACH'
            ? req.user.userId
            : null;

        // Create journey
        const journeyResult = await client.query(
            `
            INSERT INTO journeys (
                client_id,
                coach_id,
                status,
                current_stage,
                current_step
            )
            VALUES ($1, $2, 'ACTIVE', 0, 'COIN_SELECTION')
            RETURNING *
            `,
            [createdClient.id, coachId]
        );

        const journey = journeyResult.rows[0];

        // Create 10 stages
        for (let stageNumber = 0; stageNumber <= 9; stageNumber++) {
            await client.query(
                `
                INSERT INTO journey_stages (
                    journey_id,
                    stage_number,
                    status,
                    current_step
                )
                VALUES ($1, $2, $3, $4)
                `,
                [
                    journey.id,
                    stageNumber,
                    'LOCKED',
                    'COIN_SELECTION',
                ]
            );
        }

        // Create session token
        const rawToken = crypto.randomBytes(32).toString('hex');

        const tokenHash = crypto
            .createHash('sha256')
            .update(rawToken)
            .digest('hex');

        await client.query(
            `
            INSERT INTO session_access_tokens (
                journey_id,
                token_hash
            )
            VALUES ($1, $2)
            `,
            [journey.id, rawToken]
        );

        await client.query('COMMIT');

        res.status(201).json({
            id: journey.id,
            clientId: createdClient.id,
            clientName: `${createdClient.first_name} ${createdClient.last_name}`,
            status: journey.status,
            currentStage: journey.current_stage,
            currentStep: journey.current_step,
            sessionToken: rawToken,
        });
    } catch (error) {
        await client.query('ROLLBACK');

        console.error(error);

        res.status(500).json({
            message: 'Failed to create journey',
        });
    } finally {
        client.release();
    }
};


export const getJourneys = async (req, res) => {
    try {
        const { role, userId } = req.user;

        let query = `
            SELECT
                j.id,
                j.client_id AS "clientId",
                CONCAT_WS(' ', c.first_name, c.last_name) AS "clientName",
                j.coach_id AS "coachId",
                pu.name AS "coachName",
                j.status,
                j.current_stage AS "stage",
                j.current_step AS "currentStep",
                j.created_at AS "createdAt",
                j.completed_at AS "completedAt",
                gc.file_url AS "generatedCoinSrc",
                gp.file_url AS "generatedPDFSrc",
                sat.token_hash AS "sessionToken"
            FROM journeys j
            LEFT JOIN clients c
                ON c.id = j.client_id
            LEFT JOIN platform_users pu
                ON pu.id = j.coach_id::text
            LEFT JOIN generated_coins gc
                ON gc.journey_id = j.id
            LEFT JOIN generated_pdfs gp
                ON gp.journey_id = j.id
            LEFT JOIN session_access_tokens sat
                ON sat.journey_id = j.id
        `;

        const params = [];

        if (role === 'COACH') {
            query += ` WHERE j.coach_id = $1`;
            params.push(userId);
        }

        query += ` ORDER BY j.created_at DESC`;

        const result = await pool.query(query, params);

        res.json(result.rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to load journeys',
        });
    }
};

export const deleteJourney = async (req, res) => {
    const { id } = req.params;
    const { role, userId } = req.user;

    console.log(id, role, userId);

    if (!['ADMIN', 'COACH'].includes(role)) {
        return res.status(403).json({
            message: 'You are not authorized to delete journeys',
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Check journey ownership.
        const journeyResult = await client.query(
            `
            SELECT id
            FROM journeys
            WHERE id = $1
              AND ($2 = 'ADMIN' OR coach_id::text = $3)
            FOR UPDATE
            `,
            [id, role, String(userId)]
        );

        if (journeyResult.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                message: 'Journey not found or you are not authorized to delete it',
            });
        }

        // Get generated coin URLs.
        const coinsResult = await client.query(
            `
            SELECT file_url
            FROM generated_coins
            WHERE journey_id = $1
            `,
            [id]
        );

        // Get generated PDF URLs.
        const pdfsResult = await client.query(
            `
            SELECT file_url
            FROM generated_pdfs
            WHERE journey_id = $1
            `,
            [id]
        );

        const filesToDelete = [
            ...coinsResult.rows.map(row => row.file_url),
            ...pdfsResult.rows.map(row => row.file_url),
        ].filter(Boolean);

        // Delete database records.
        await client.query(
            'DELETE FROM session_access_tokens WHERE journey_id = $1',
            [id]
        );

        await client.query(
            'DELETE FROM journey_stages WHERE journey_id = $1',
            [id]
        );

        await client.query(
            'DELETE FROM generated_coins WHERE journey_id = $1',
            [id]
        );

        await client.query(
            'DELETE FROM generated_pdfs WHERE journey_id = $1',
            [id]
        );

        await client.query(
            'DELETE FROM journeys WHERE id = $1',
            [id]
        );

        await client.query('COMMIT');

        // Delete generated files from Cloudflare R2.
        const deletionResults = await Promise.allSettled(
            filesToDelete.map(fileUrl => deleteFromR2(fileUrl))
        );

        const failedDeletions = deletionResults
            .map((result, index) => ({
                result,
                fileUrl: filesToDelete[index],
            }))
            .filter(item => item.result.status === 'rejected');

        if (failedDeletions.length > 0) {
            console.error(
                'Some R2 files could not be deleted:',
                failedDeletions
            );
        }

        return res.json({
            message: 'Journey deleted successfully',
            id,
            r2FilesDeleted: filesToDelete.length - failedDeletions.length,
            r2FilesFailed: failedDeletions.length,
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Failed to delete journey:', error);

        return res.status(500).json({
            message: 'Failed to delete journey',
        });
    } finally {
        client.release();
    }
};
