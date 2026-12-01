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

async function create({ title, content, author_id, published }) {
  const { rows } = await pool.query(
    'INSERT INTO posts (title, content, author_id, published) VALUES ($1, $2, $3, $4) RETURNING *',
    [title, content, author_id, published ?? false]
  );
  return rows[0];
}

async function update(id, { title, content, author_id, published }) {
  const { rows } = await pool.query(
    'UPDATE posts SET title = $1, content = $2, author_id = $3, published = $4 WHERE id = $5 RETURNING *',
    [title, content, author_id, published ?? false, id]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM posts WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { getAll, getById, getByAuthor, create, update, remove };