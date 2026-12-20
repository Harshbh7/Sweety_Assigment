function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'Route not found.' });
}

function errorHandler(err, req, res, _next) {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }

  if (err && err.code === '22P02') {
    return res.status(400).json({ message: 'Invalid identifier format.' });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  const status = err.status || 500;
  const message = status >= 500 ? 'An unexpected server error occurred.' : err.message;
  return res.status(status).json({ message });
}

module.exports = { notFoundHandler, errorHandler };
