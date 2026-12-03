
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const { app } = require('electron');

let db;

function runMigrations() {
    const schemaPath = path.join(
        __dirname,
        'database',
        'schema',
        'initial.sql'
    );

    const schema = fs.readFileSync(
        schemaPath,
        'utf-8'
    );

    const migration = db.transaction(() => {
        db.exec(schema);

        db.pragma('user_version = 1');
    });

    migration();
}

function initializeDatabase() {
    const databaseDirectory = path.join(
        app.getPath('userData'),
        'database'
    );

    fs.mkdirSync(databaseDirectory, {
        recursive: true
    });

    const databasePath = path.join(
        databaseDirectory,
        'parklite.db'
    );

    db = new Database(databasePath);

    db.pragma('foreign_keys = ON');
    db.pragma('journal_mode = WAL');

    runMigrations();

    console.log(
        'Banco SQLite inicializado:',
        databasePath
    );

    return db;
}

function getDatabase() {
    if (!db) {
        throw new Error(
            'Banco de dados não inicializado.'
        );
    }

    return db;
}

module.exports = {
    initializeDatabase,
    getDatabase
};
