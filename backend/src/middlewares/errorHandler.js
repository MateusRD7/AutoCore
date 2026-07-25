function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.stack || err.message || err);

  const statusCode = err.statusCode || 500;
  const message = err.statusCode ? err.message : 'Erro interno do servidor.';

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { details: err.message })
  });
}

module.exports = errorHandler;