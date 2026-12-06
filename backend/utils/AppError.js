export default class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message)
    this.statusCode = statusCode
    this.code = code // short label the frontend can react to, e.g. 'TOKEN_EXPIRED'
  }
}