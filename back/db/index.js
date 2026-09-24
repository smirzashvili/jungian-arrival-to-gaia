import { Pool } from 'pg';

console.log(process.env.DATABASE_URL)
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL error:', error);
});

async function query(text, params) {
    return pool.query(text, params);
};

export { pool, query };


// clients - represents the person doing the journey
// ────────────────────────
// id
// first_name
// last_name
// created_at
// updated_at

// Example:
// id: 1
// first_name: Sarah
// last_name: Johnson

//-----------------------------------

// journeys - one complete coaching session/cycle
// ────────────────────────
// id
// client_id
// coach_id
// status
// current_stage
// current_step
// started_at
// completed_at
// created_at
// updated_at

// Example:
// Journey #123
// Client: Sarah
// Coach: Saba
// Status: IN_PROGRESS
// Current stage: 4
// Current step: UNIQUE_COIN

//-----------------------------------

// journey_stages - each journey contains 10 stages
// journey_stages
// ────────────────────────────
// id
// journey_id
// stage_number
// status
// current_step
// started_at
// completed_at

// Example:
// Journey #123
// Stage 1 → COMPLETED
// Stage 2 → COMPLETED
// Stage 3 → COMPLETED
// Stage 4 → IN_PROGRESS
// Stage 5 → LOCKED
// Stage 6 → LOCKED
// ...
// Stage 10 → LOCKED

//-----------------------------------

//stage_coin_selections
// ────────────────────────
// id
// journey_stage_id
// coin_id
// selected_at

// Later the coach dashboard can show:

// Sarah Johnson

// Stage 1: Trust
// Stage 2: Courage
// Stage 3: Independence
// Stage 4: Transformation
// ...

//-----------------------------------

// action_plans
// ────────────────────────────────
// journey_stage_id
// what_to_do
// when_to_do
// support_resources
// obstacles_response
// accountability
// success_definition

//-----------------------------------

// commitment_contracts

//-----------------------------------

// session_access_tokens
// ────────────────────────
// id
// journey_id
// token_hash
// expires_at
// revoked_at
// last_used_at
// created_at
