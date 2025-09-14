const { createSecretKey } = require('crypto');
const { jwtVerify } = require('jose');
const { ApiError } = require('../globalUtil');
const jwtKey = createSecretKey(process.env.JWT_SECRET, 'utf-8');

const utilFuncs = {
  requireAuth: async (req, res, next) => {
    try {
      const { jwt } = req.cookies;
      if (!jwt) throw new ApiError("You are not authenticated!", 401);
      const { payload, protectedHeader } = await jwtVerify(jwt, jwtKey, {
        issuer: process.env.JWT_ISSUER,
        audience: process.env.JWT_AUDIENCE
      });
      req.userId = payload.userId;
      next();
    } catch (e) {
      throw new ApiError(e.message);
    }
  },

  asyncRouteHandler: (func) => (req, res, next) => {
    Promise.resolve(func(req, res, next)).catch(next);
  }
}

module.exports = { ...utilFuncs };