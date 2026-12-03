
CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),

    parking_name TEXT NOT NULL DEFAULT 'ParkLite',

    capacity INTEGER NOT NULL DEFAULT 10
        CHECK (capacity > 0),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS parking_spaces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    code TEXT NOT NULL UNIQUE,

    active INTEGER NOT NULL DEFAULT 1
        CHECK (active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    plate TEXT NOT NULL UNIQUE,

    model TEXT,

    color TEXT,

    vehicle_type TEXT NOT NULL DEFAULT 'CAR',

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS parking_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    vehicle_id INTEGER NOT NULL,

    parking_space_id INTEGER,

    entry_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    exit_at TEXT,

    amount_cents INTEGER,

    status TEXT NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'COMPLETED')),

    FOREIGN KEY (vehicle_id)
        REFERENCES vehicles(id),

    FOREIGN KEY (parking_space_id)
        REFERENCES parking_spaces(id),

    CHECK (
        (status = 'ACTIVE' AND exit_at IS NULL)
        OR
        (status = 'COMPLETED' AND exit_at IS NOT NULL)
    ),

    CHECK (
        amount_cents IS NULL OR amount_cents >= 0
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS
    idx_active_vehicle
ON parking_sessions(vehicle_id)
WHERE status = 'ACTIVE';

CREATE UNIQUE INDEX IF NOT EXISTS
    idx_active_space
ON parking_sessions(parking_space_id)
WHERE status = 'ACTIVE'
AND parking_space_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS
    idx_sessions_entry
ON parking_sessions(entry_at);

CREATE INDEX IF NOT EXISTS
    idx_sessions_status
ON parking_sessions(status);

INSERT OR IGNORE INTO settings (
    id,
    parking_name,
    capacity
) VALUES (
    1,
    'ParkLite',
    10
);

INSERT OR IGNORE INTO parking_spaces (code)
VALUES
    ('V01'),
    ('V02'),
    ('V03'),
    ('V04'),
    ('V05'),
    ('V06'),
    ('V07'),
    ('V08'),
    ('V09'),
    ('V10');
