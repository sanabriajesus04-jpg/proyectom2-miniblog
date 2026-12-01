const pool = require('../db');

async function getAll() {
  const { rows } = await pool.query('SELECT * FROM authors ORDER BY id');
  return rows;
}

async function getById(id) {
  const { rows } = await pool.query('SELECT * FROM authors WHERE id = $1', [id]);
  return rows[0];
}

async function create({ name, email, bio }) {
  const { rows } = await pool.query(
    'INSERT INTO authors (name, email, bio) VALUES ($1, $2, $3) RETURNING *',
    [name, email, bio ?? null]
  );
  return rows[0];
}

async function update(id, { name, email, bio }) {
  const { rows } = await pool.query(
    'UPDATE authors SET name = $1, email = $2, bio = $3 WHERE id = $4 RETURNING *',
    [name, email, bio ?? null, id]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM authors WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { getAll, getById, create, update, remove };