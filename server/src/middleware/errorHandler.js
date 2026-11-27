export function errorHandler(err, _req, res, _next) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages[0] || 'Validation failed', details: messages });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ error: `An account or record with that ${field} already exists.` });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier format.' });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode >= 500 ? 'Internal server error. Please try again.' : err.message;
  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }
  return res.status(statusCode).json({ error: message });
}
