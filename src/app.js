const express = require('express');
const authorsRouter = require('./routes/authors');
const postsRouter = require('./routes/posts');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'API MiniBlog funcionando' });
});

app.use('/authors', authorsRouter);
app.use('/posts', postsRouter);

module.exports = app;