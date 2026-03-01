const express = require("express");
const {
  getAllProducts,
  getSingleProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadImage,
} = require("../controllers/productController");

const { getSingleProductReviews } = require('../controllers/reviewController')

const { authorizePermissions, authUser} = require('../middleware/authentication')

const router = express.Router();

router
  .route("/")
  .get(getAllProducts)
  .post(authUser, authorizePermissions("admin"), createProduct);
router
  .route("/:id")
  .get(getSingleProduct)
  .patch(authUser, authorizePermissions("admin"), updateProduct)
  .delete(authUser, authorizePermissions("admin"), deleteProduct);
  router
    .route("/:id/reviews").get(getSingleProductReviews)
router
  .route("/uploadImage")
  .post(authUser, authorizePermissions("admin"), uploadImage);

module.exports = router
