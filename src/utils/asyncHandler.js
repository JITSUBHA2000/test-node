/**
 * Async Handler Wrapper
 * Eliminates the need for try/catch in every async route handler.
 * Forwards any thrown errors to Express's next() error middleware.
 *
 * @param {Function} fn - Async route handler
 * @returns {Function} Express middleware
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
