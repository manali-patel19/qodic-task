const notFoundHandler = (_req, res) => {
  res.status(404).json({ message: "Route not found" });
};

const errorHandler = (error, _req, res, _next) => {
  console.error(error);

  if (res.headersSent) {
    return;
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal server error";

  res.status(statusCode).json({ message });
};

export { notFoundHandler, errorHandler };
