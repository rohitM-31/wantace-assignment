// Catch-all error handler. Nothing in this app should fail silently: any
// unexpected error still gets logged server-side and returns a clean JSON
// error to the client rather than an HTML stack trace or a hung request.
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[error]', err);
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? 'Something went wrong on our end. Please try again.' : err.message
  });
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Not found' });
}
