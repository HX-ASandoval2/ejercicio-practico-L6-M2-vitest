/**
 * ?Middleware centralizado de manejo de errores para Express.
 * 
 * ?Express identifica este middleware como error handler por tener
 * ?exactamente 4 parámetros: (err, req, res, next).
 * 
 * ?Se activa cuando cualquier parte de la app llama a next(error).
 */
export const errorHandler = (err, req, res, next) => {
  //* Si el error tiene un statusCode definido, lo usamos.
  //* Si no, asumimos un error interno del servidor (500).
  const statusCode = err.statusCode || 500;

  console.error(`[ERROR] ${statusCode} - ${err.message}`);

  //* Respondemos siempre con la misma estructura.
  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
};

export const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};