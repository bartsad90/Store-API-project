const User = require("../models/user");
require("dotenv").config();
const jwt = require("jsonwebtoken");
const { StatusCodes } = require("http-status-codes");
const {
  CustomAPIError,
  UnauthenticatedError,
  NotFoundError,
  BadRequestError,
} = require("../errors");
const {
  createToken,
  isValidToken,
  attachCookiesToResponse,
  createTokenUser
} = require("../utils");
const bcrypt = require("bcryptjs/dist/bcrypt");

const register = async (req, res) => {
  const { name, email, password } = req.body;

  const emailExists = await User.findOne({ email });
  if (emailExists) {
    throw new BadRequestError(
      "User with this email already exists. Provide a different email",
    );
  }

  //sets up admin for the first account
  const isFirstUser = await User.countDocuments({});
  const role = isFirstUser === 0 ? "admin" : "user";

  const newUser = await User.create({
    name,
    email,
    password,
    role,
  });

  const tokenUser = createTokenUser(newUser)

  // const oneDay = 1000 * 60 * 60 * 24
  // res.cookie('token', token, {
  //   httpOnly:true,
  //   expiresIn: Date(Date.now() + oneDay)
  // })

  attachCookiesToResponse({ res, user: tokenUser });

  res.status(StatusCodes.CREATED).json({ user: tokenUser });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new BadRequestError("Provide email and password");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new UnauthenticatedError("Provide valid credentials.");
  }

  const candidatePassword = password;
  const isPasswordCorrect = await user.comparePassword(candidatePassword);

  if (!isPasswordCorrect) {
    throw new UnauthenticatedError("Please provide a correct password");
  }

  // the payload for jwt has to be a plain object, not a Mongoose document, so passing in user will return an error 
  const tokenUser = createTokenUser(user)


  attachCookiesToResponse({ res, user: tokenUser });
  res.status(StatusCodes.CREATED).json({ user: tokenUser });
};

const logout = async (req, res) => {
  res.cookie('token', 'some string value', {
	httpOnly: true,
	expires: new Date(Date.now() + 5 * 1000),
	secure:process.env.NODE_ENV === 'production'
	})

  res.status(StatusCodes.OK).json({msg: 'user logged out'});
};

module.exports = {
  register,
  login,
  logout,
};
