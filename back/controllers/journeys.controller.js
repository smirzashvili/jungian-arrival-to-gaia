import crypto from 'crypto';
import { pool } from '../db/index.js';

export const createJourney = async (req, res) => {
    const { firstName, lastName } = req.body;

    console.log(firstName, lastName)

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

        // Create journey
        const journeyResult = await client.query(
            `
            INSERT INTO journeys (
                client_id,
                status,
                current_stage,
                current_step
            )
            VALUES ($1, 'ACTIVE', 1, 'COIN_SELECTION')
            RETURNING *
            `,
            [createdClient.id]
        );

        const journey = journeyResult.rows[0];

        // Create 10 stages
        for (let stageNumber = 1; stageNumber <= 10; stageNumber++) {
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
                    stageNumber === 1
                        ? 'AVAILABLE'
                        : 'LOCKED',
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
            [journey.id, tokenHash]
        );

        await client.query('COMMIT');

        res.status(201).json({
            id: journey.id,
            clientId: createdClient.id,
            clientName: `${createdClient.first_name} ${createdClient.last_name}`,
            status: journey.status,
            currentStage: journey.current_stage,
            currentStep: journey.current_step,
            sessionToken: tokenHash,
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
        const result = await pool.query(`
            SELECT
                j.id,

                CONCAT(c.first_name, ' ', c.last_name) AS "clientName",

                j.status,

                j.current_stage AS stage,

                j.current_step AS "currentStep",

                j.created_at AS "createdAt",

                j.completed_at AS "completedAt",

                sat.token_hash AS "sessionToken",

                gc.file_url AS "generatedCoinSrc",

                gp.file_url AS "generatedPDFSrc"

            FROM journeys j

            JOIN clients c
                ON c.id = j.client_id

            LEFT JOIN session_access_tokens sat
                ON sat.journey_id = j.id
                AND sat.revoked_at IS NULL

            LEFT JOIN generated_coins gc
                ON gc.journey_id = j.id

            LEFT JOIN generated_pdfs gp
                ON gp.journey_id = j.id

            ORDER BY j.created_at DESC
        `);

        res.json(result.rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to load journeys',
        });
    }
};