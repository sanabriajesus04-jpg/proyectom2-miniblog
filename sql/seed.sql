-- Datos de ejemplo para MiniBlog.
-- Se puede ejecutar más de una vez: no duplica datos (ON CONFLICT y WHERE NOT EXISTS).
-- Requiere que las tablas ya existan (sql/setup.sql).

-- ===== Authors =====
-- El email es único: si ya existe, la fila se omite.
INSERT INTO authors (name, email, bio) VALUES
  ('Ana García', 'ana@example.com', 'Desarrolladora full-stack apasionada por Node.js'),
  ('Carlos Ruiz', 'carlos@example.com', 'Escritor técnico especializado en bases de datos'),
  ('María López', 'maria@example.com', 'Ingeniera de software con foco en APIs REST')
ON CONFLICT (email) DO NOTHING;

-- ===== Posts =====
-- Cada post se asocia a su author por email, sin depender de los ids.
-- Se inserta solo si no existe un post con el mismo título y el mismo author.
INSERT INTO posts (title, content, author_id, published)
SELECT v.title, v.content, a.id, v.published
FROM (VALUES
  ('Introducción a Node.js', 'Node.js es un runtime de JavaScript...', 'ana@example.com', true),
  ('PostgreSQL vs MySQL', 'Ambas bases de datos tienen ventajas...', 'carlos@example.com', true),
  ('APIs RESTful', 'REST es un estilo arquitectónico...', 'ana@example.com', true),
  ('Manejo de errores en Express', 'El manejo apropiado de errores...', 'maria@example.com', false),
  ('Async/Await explicado', 'Las promesas simplifican el código asíncrono...', 'ana@example.com', false)
) AS v(title, content, author_email, published)
JOIN authors a ON a.email = v.author_email
WHERE NOT EXISTS (
  SELECT 1 FROM posts p
  WHERE p.title = v.title AND p.author_id = a.id
);

-- ===== Comments =====
-- Cada comment se asocia a su post (por título) y a su author (por email).
-- Se inserta solo si no existe el mismo comment en ese post.
INSERT INTO comments (post_id, author_id, content)
SELECT p.id, a.id, v.content
FROM (VALUES
  ('Introducción a Node.js', 'carlos@example.com', 'Muy buena introducción, gracias por compartirla.'),
  ('Introducción a Node.js', 'maria@example.com', 'Me sirvió para entender cómo funciona el runtime.'),
  ('PostgreSQL vs MySQL', 'ana@example.com', 'Buena comparación, me ayudó a elegir.'),
  ('APIs RESTful', 'carlos@example.com', 'Clara explicación de los verbos HTTP.')
) AS v(post_title, author_email, content)
JOIN posts p ON p.title = v.post_title
JOIN authors a ON a.email = v.author_email
WHERE NOT EXISTS (
  SELECT 1 FROM comments c
  WHERE c.post_id = p.id AND c.author_id = a.id AND c.content = v.content
);