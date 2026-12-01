const pool = require('../db');

async function getAll() {
  const { rows } = await pool.query('SELECT * FROM posts ORDER BY id');
  return rows;
}

async function getById(id) {
  const { rows } = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);
  return rows[0];
}

async function getByAuthor(authorId) {
  const { rows: authors } = await pool.query('SELECT * FROM authors WHERE id = $1', [authorId]);

  if (authors.length === 0) {
    return null;
  }

  const { rows: posts } = await pool.query(
    'SELECT * FROM posts WHERE author_id = $1 ORDER BY id',
    [authorId]
  );

  return { author: authors[0], posts };
}

module.exports = { getAll, getById, getByAuthor };