require("dotenv");
const { UnauthenticatedError, UnauthorizedError } = require("../errors");
const {
  createToken,
  isValidToken,
  attachCookiesToResponse,
} = require("../utils");

const authUser = async (req, res, next) => {
  const { token } = req.signedCookies;

  if (!token) {
    throw new UnauthenticatedError("No token");
  }

  try {
    const { name, userId, role } = isValidToken({ token });
    req.user = { name, userId, role };
    console.log(req.user)
    next();
  } catch (error) {
    throw new UnauthenticatedError("No valid token");
  }
};

const authorizePermissions = (...roles) => {
  return (req, res, next) => {
    const {role} = req.user
    if (!roles.includes(role)) {
      throw new UnauthorizedError('No role privileges')
    }
    next()
  }
}

module.exports = { authorizePermissions, authUser };
