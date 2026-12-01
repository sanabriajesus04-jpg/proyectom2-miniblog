const express = require('express');
const postsService = require('../services/postsService');

const router = express.Router();

router.get('/', async (req, res) => {
  const posts = await postsService.getAll();
  res.status(200).json(posts);
});

router.get('/author/:authorId', async (req, res) => {
  const authorId = Number(req.params.authorId);

  if (!Number.isInteger(authorId) || authorId <= 0) {
    return res.status(400).json({ error: 'ID de autor inválido' });
  }

  const result = await postsService.getByAuthor(authorId);

  if (!result) {
    return res.status(404).json({ error: 'Autor no encontrado' });
  }

  res.status(200).json(result);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const post = await postsService.getById(id);

  if (!post) {
    return res.status(404).json({ error: 'Post no encontrado' });
  }

  res.status(200).json(post);
});

module.exports = router;