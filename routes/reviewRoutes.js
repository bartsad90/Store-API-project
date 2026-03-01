const express = require("express");
const {
  getAllReviews,
  createReview,
  getSingleReview,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController");

const {authUser} = require('../middleware/authentication');

const router = new express.Router();

router.route("/").get(getAllReviews).post(authUser, createReview);

router
  .route("/:id")
  .get(getSingleReview)
  .patch(authUser, updateReview)
  .delete(authUser, deleteReview);



module.exports = router