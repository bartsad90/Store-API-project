const {
  getAllOrders,
  getSingleOrder,
  getCurrentUserOrder,
  createOrder,
  updateOrder,
} = require("../controllers/orderController");

const express = require("express");

const {
  authorizePermissions,
  authUser,
} = require("../middleware/authentication");

const router = express.Router();

router
  .route("/showAllMyOrders")
  .get(authUser, getCurrentUserOrder);

router
  .route("/:id")
  .get(authUser, getSingleOrder)
  .patch(authUser, updateOrder);

router
  .route("/")
  .get(authUser, authorizePermissions("admin"), getAllOrders)
  .post(authUser, createOrder);


module.exports = router;
