const env = require('../config/env');

function requireFields(fields = []) {
  return function validate(req, res, next) {
    const missing = fields.filter((field) => req.body[field] === undefined || req.body[field] === null || req.body[field] === '');

    if (missing.length) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: missing.map((field) => `${field} is required`)
      });
    }

    return next();
  };
}

function requireInternalToken(req, res, next) {
  const token = req.headers['x-internal-token'];
  if (token !== env.internalApiToken) {
    return res.status(401).json({ success: false, message: 'Invalid internal token' });
  }
  return next();
}

module.exports = {
  requireFields,
  requireInternalToken
};
