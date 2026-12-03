
const { ipcMain } = require('electron');
const { getDatabase } = require('../database');

function registerParkingHandlers() {

    ipcMain.handle('parking:register-entry', async (event, data) => {

        const db = getDatabase();

        if (!data || typeof data.plate !== 'string') {
            throw new Error('Placa inválida.');
        }

        const plate = data.plate
            .toUpperCase()
            .replace(/[\s-]/g, '');

        if (!/^[A-Z0-9]{7}$/.test(plate)) {
            throw new Error('Informe uma placa válida.');
        }

        const vehicleType = data.vehicleType || 'CAR';

        const allowedTypes = [
            'CAR',
            'MOTORCYCLE'
        ];

        if (!allowedTypes.includes(vehicleType)) {
            throw new Error('Tipo de veículo inválido.');
        }

        const registerEntry = db.transaction(() => {

            const existingSession = db.prepare(`
                SELECT id
                FROM parking_sessions
                WHERE vehicle_id = (
                    SELECT id
                    FROM vehicles
                    WHERE plate = ?
                )
                AND status = 'ACTIVE'
            `).get(plate);

            if (existingSession) {
                throw new Error(
                    'Este veículo já está estacionado.'
                );
            }

            const availableSpace = db.prepare(`
                SELECT ps.id, ps.code
                FROM parking_spaces ps
                WHERE ps.active = 1
                AND NOT EXISTS (
                    SELECT 1
                    FROM parking_sessions session
                    WHERE session.parking_space_id = ps.id
                    AND session.status = 'ACTIVE'
                )
                ORDER BY ps.code
                LIMIT 1
            `).get();

            if (!availableSpace) {
                throw new Error(
                    'Não existem vagas disponíveis.'
                );
            }

            db.prepare(`
                INSERT OR IGNORE INTO vehicles (
                    plate,
                    model,
                    color,
                    vehicle_type
                ) VALUES (?, ?, ?, ?)
            `).run(
                plate,
                data.model || null,
                data.color || null,
                vehicleType
            );

            const vehicle = db.prepare(`
                SELECT id, plate
                FROM vehicles
                WHERE plate = ?
            `).get(plate);

            const result = db.prepare(`
                INSERT INTO parking_sessions (
                    vehicle_id,
                    parking_space_id
                ) VALUES (?, ?)
            `).run(
                vehicle.id,
                availableSpace.id
            );

            return {
                sessionId: Number(result.lastInsertRowid),
                plate: vehicle.plate,
                space: availableSpace.code
            };
        });

        return registerEntry();
    });

    
    // Consultar veículos estacionados
    ipcMain.handle('parking:list-active', async () => {

        const db = getDatabase();

        return db.prepare(`
            SELECT
                session.id AS session_id,
                vehicle.plate,
                vehicle.model,
                vehicle.color,
                vehicle.vehicle_type,
                space.code AS space,
                session.entry_at

            FROM parking_sessions session

            INNER JOIN vehicles vehicle
                ON vehicle.id = session.vehicle_id

            LEFT JOIN parking_spaces space
                ON space.id = session.parking_space_id

            WHERE session.status = 'ACTIVE'

            ORDER BY session.entry_at ASC
        `).all();
    });


    // Consultar resumo do estacionamento
    ipcMain.handle('parking:get-summary', async () => {

        const db = getDatabase();

        const capacity = db.prepare(`
            SELECT COUNT(*) AS total
            FROM parking_spaces
            WHERE active = 1
        `).get().total;

        const occupied = db.prepare(`
            SELECT COUNT(*) AS total
            FROM parking_sessions
            WHERE status = 'ACTIVE'
        `).get().total;

        return {
            capacity,
            occupied,
            available: capacity - occupied
        };
    });

}

module.exports = {
    registerParkingHandlers
};
