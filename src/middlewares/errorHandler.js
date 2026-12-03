function notFound(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido' });
  }

  // 23505: valor duplicado en una columna única (el email de authors)
  if (err.code === '23505') {
    return res.status(409).json({ error: 'El email ya está registrado' });
  }

  // 23503: la clave foránea apunta a un registro que no existe
  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referencia inválida: el registro relacionado no existe' });
  }

  // 22001: texto más largo que el límite de la columna (por ejemplo, un name de más de 100 caracteres)
  if (err.code === '22001') {
    return res.status(400).json({ error: 'Algún campo supera la longitud máxima permitida' });
  }

  // 22003: número fuera del rango permitido (por ejemplo, un id mayor al máximo de integer)
  if (err.code === '22003') {
    return res.status(400).json({ error: 'Algún número está fuera del rango permitido' });
  }

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { notFound, errorHandler };