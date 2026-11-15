export const sendsuccessResponse = (res, data, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export const sendErrorResponse = (res, error, statusCode = 500) => {
  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error',
    data: null, 
  });
}
