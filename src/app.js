const express = require('express');
const authorsRouter = require('./routes/authors');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'API MiniBlog funcionando' });
});

app.use('/authors', authorsRouter);

module.exports = app;