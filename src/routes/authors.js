const express = require('express');

const router = express.Router();

// Datos temporales en memoria (luego los reemplazamos por PostgreSQL)
const authors = [
  { id: 1, name: 'Ana García', email: 'ana@example.com', bio: 'Desarrolladora full-stack apasionada por Node.js' },
  { id: 2, name: 'Carlos Ruiz', email: 'carlos@example.com', bio: 'Escritor técnico especializado en bases de datos' },
  { id: 3, name: 'María López', email: 'maria@example.com', bio: 'Ingeniera de software con foco en APIs REST' },
];

router.get('/', (req, res) => {
  res.status(200).json(authors);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const author = authors.find((a) => a.id === id);

  if (!author) {
    return res.status(404).json({ error: 'Autor no encontrado' });
  }

  res.status(200).json(author);
});

module.exports = router;