const express = require('express');
const cors = require('cors');
const authorsRouter = require('./routes/authors');
const postsRouter = require('./routes/posts');
const commentsRouter = require('./routes/comments');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'API MiniBlog funcionando' });
});

app.use('/authors', authorsRouter);
app.use('/posts/:id/comments', commentsRouter);
app.use('/posts', postsRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;