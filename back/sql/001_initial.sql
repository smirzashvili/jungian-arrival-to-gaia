CREATE TABLE generated_coins (
    id SERIAL PRIMARY KEY,

    journey_id INTEGER NOT NULL
        REFERENCES journeys(id)
        ON DELETE CASCADE,

    file_url TEXT NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_generated_coins_journey_id
ON generated_coins(journey_id);


CREATE TABLE generated_pdfs (
    id SERIAL PRIMARY KEY,

    journey_id INTEGER NOT NULL
        REFERENCES journeys(id)
        ON DELETE CASCADE,

    file_url TEXT NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_generated_pdfs_journey_id
ON generated_pdfs(journey_id);