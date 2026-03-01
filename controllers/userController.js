const { StatusCodes } = require("http-status-codes");
const User = require("../models/user");
const {
  BadRequestError,
  NotFoundError,
  UnauthenticatedError,
} = require("../errors");
const {
  createTokenUser,
  attachCookiesToResponse,
  checkPermissions,
} = require("../utils");

const getAllUsers = async (req, res) => {
  const userList = await User.find({ role: "user" }).select("-password");

  res.status(StatusCodes.OK).send(userList);
};

const getSingleUser = async (req, res) => {
  const { id } = req.params;
  const user = await User.findOne({ _id: id }).select("-password");

  if (!user) {
    throw new NotFoundError(`User id: ${id} does not exist`);
  }

  checkPermissions(req.user, user._id);
  res.status(StatusCodes.OK).send(user);
};


const showCurrentUser = async (req, res) => {
  res.status(StatusCodes.OK).json({ user: req.user });
};

const updateUser = async (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    throw new BadRequestError("Provide new name and/or email to change");
  }

  const user = await User.findOne({ _id: req.user.userId });

  user.email = email;
  user.name = name;

  await user.save();

  res.status(StatusCodes.OK).send("success");
};

// updateUser with findOneAndUpdate
//
// const updateUser = async (req, res) => {
//   const { name, email } = req.body;
//   const { userId } = req.user;

//   if (!name || !email) {
//     throw new BadRequestError("Provide new name and/or email to change");
//   }

//   const user = await User.findOneAndUpdate(
//     { _id: userId },
//     { name, email },
//     { new: true, runValidators: true },
//   );

//   const tokenUser = createTokenUser(user);

//   attachCookiesToResponse({ res, user: tokenUser });

//   res.status(StatusCodes.OK).json({ updatedUser: user });
// };

const updateUserPassword = async (req, res) => {
  const { password, newPassword } = req.body;
  const { userId } = req.user;
  if (!password || !newPassword) {
    throw new BadRequestError(
      "Provide the current password and the new password",
    );
  }
  const user = await User.findOne({ _id: userId });

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    throw new UnauthenticatedError("Provide correct credentials");
  }

  user.password = newPassword;

  const updatedUser = await User.findOneAndUpdate({ _id: userId }, user);
  await user.save();
  res.status(StatusCodes.OK).json({ updatedUser });
};

module.exports = {
  getAllUsers,
  getSingleUser,
  showCurrentUser,
  updateUser,
  updateUserPassword,
};
