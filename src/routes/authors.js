const express = require('express');
const authorsService = require('../services/authorsService');

const router = express.Router();

router.get('/', async (req, res) => {
  const authors = await authorsService.getAll();
  res.status(200).json(authors);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const author = await authorsService.getById(id);

  if (!author) {
    return res.status(404).json({ error: 'Autor no encontrado' });
  }

  res.status(200).json(author);
});

router.post('/', async (req, res) => {
  const { name, email, bio } = req.body || {};

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'El nombre es obligatorio' });
  }
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ error: 'El email es obligatorio' });
  }

  const author = await authorsService.create({
    name: name.trim(),
    email: email.trim(),
    bio,
  });

  res.status(201).json(author);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const { name, email, bio } = req.body || {};

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'El nombre es obligatorio' });
  }
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ error: 'El email es obligatorio' });
  }

  const author = await authorsService.update(id, {
    name: name.trim(),
    email: email.trim(),
    bio,
  });

  if (!author) {
    return res.status(404).json({ error: 'Autor no encontrado' });
  }

  res.status(200).json(author);
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const deleted = await authorsService.remove(id);

  if (!deleted) {
    return res.status(404).json({ error: 'Autor no encontrado' });
  }

  res.status(204).send();
});

module.exports = router;