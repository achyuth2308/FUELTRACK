const authService = require('../services/authService');
const response = require('../utils/responseHelper');

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return response.success(res, result, 'User registered', 201);
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return response.success(res, result, 'Login successful');
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getProfile(req.user.sub);
    return response.success(res, user, 'Profile fetched');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  me
};
