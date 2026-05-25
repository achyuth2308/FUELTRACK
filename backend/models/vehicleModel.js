const db = require('../config/db');

async function getAll() {
  const query = `
    SELECT id, registration_number, device_imei, name, status, created_at
    FROM vehicles
    ORDER BY id DESC
  `;
  const { rows } = await db.query(query);
  return rows;
}

async function getById(id) {
  const query = `
    SELECT id, registration_number, device_imei, name, status, created_at
    FROM vehicles
    WHERE id = $1
  `;
  const { rows } = await db.query(query, [id]);
  return rows[0] || null;
}

async function getByImei(deviceImei) {
  const { rows } = await db.query('SELECT * FROM vehicles WHERE device_imei = $1', [deviceImei]);
  return rows[0] || null;
}

async function create({ registrationNumber, deviceImei, name, status = 'active' }) {
  const query = `
    INSERT INTO vehicles (registration_number, device_imei, name, status)
    VALUES ($1, $2, $3, $4)
    RETURNING id, registration_number, device_imei, name, status, created_at
  `;
  const { rows } = await db.query(query, [registrationNumber, deviceImei, name, status]);
  return rows[0];
}

module.exports = {
  getAll,
  getById,
  getByImei,
  create
};
