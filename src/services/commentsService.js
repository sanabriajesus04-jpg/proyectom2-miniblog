const pool = require('../db');

async function getByPost(postId) {
  const { rows: posts } = await pool.query('SELECT id FROM posts WHERE id = $1', [postId]);

  if (posts.length === 0) {
    return null;
  }

  const { rows } = await pool.query(
    'SELECT * FROM comments WHERE post_id = $1 ORDER BY id',
    [postId]
  );
  return rows;
}

async function create({ post_id, author_id, content }) {
  const { rows } = await pool.query(
    'INSERT INTO comments (post_id, author_id, content) VALUES ($1, $2, $3) RETURNING *',
    [post_id, author_id, content]
  );
  return rows[0];
}

module.exports = { getByPost, create };