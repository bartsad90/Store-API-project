const {
  getAllUsers,
  getSingleUser,
  showCurrentUser,
  updateUser,
  updateUserPassword,
} = require('../controllers/userController')

const { authorizePermissions, authUser} = require('../middleware/authentication')

const express = require('express')
const router = express.Router()

router.route('/').get(authUser, authorizePermissions('admin'), getAllUsers)
router.route('/showMe').get(authUser, showCurrentUser)
router.route('/updateUser').patch(authUser, updateUser)
router.route('/updateUserPassword').patch(authUser, updateUserPassword)
router.route('/:id').get(authUser, getSingleUser)

module.exports = router