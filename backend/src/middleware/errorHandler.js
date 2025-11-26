const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      details: err.errors,
    });
  }

  if (err.name === 'UnauthorizedError' || err.message === 'Unauthorized') {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: err.message,
    });
  }

  if (err.name === 'ForbiddenError' || err.message === 'Forbidden') {
    return res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: err.message || 'You do not have permission to perform this action',
    });
  }

  if (err.name === 'NotFoundError' || err.message === 'Not Found') {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: err.message,
    });
  }

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
};

module.exports = {
  errorHandler,
  notFoundHandler,
};
