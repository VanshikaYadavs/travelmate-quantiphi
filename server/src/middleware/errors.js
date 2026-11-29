
const notFound = (req, res, next) => {
  res.status(404).json({
    message: `Route not found: ${req.originalUrl}`
  });
};

const errorHandler = (err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode ||
    (err.name === "ValidationError" || err.name === "CastError"
      ? 400
      : err.code === 11000
        ? 409
        : 500);

  res.status(statusCode).json({
    message: err.message || "Internal Server Error"
  });
};

module.exports = {
  notFound,
  errorHandler
};
