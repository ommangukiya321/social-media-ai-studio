export function notFoundMiddleware(req, res) {
  return res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: 'Route not found.',
  });
}

export default notFoundMiddleware;
