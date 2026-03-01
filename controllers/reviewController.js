const { StatusCodes } = require("http-status-codes")
const Review = require('../models/review')
const Product = require('../models/product')
const { NotFoundError, BadRequestError, UnauthorizedError } = require("../errors")
const checkPermissions = require('../utils/checkPermissions')

const getAllReviews = async (req, res) => {
  const reviews = await Review.find({})
  .populate({
    path: 'product',
    select: 'name company price'
  })
  res.status(StatusCodes.OK).json({reviews, count: reviews.length})
}

const createReview = async (req, res) => {
  req.body.user = req.user.userId
  const { product: productId } = req.body
  
  const isValidProduct = await Product.findOne({_id: productId})
  if (!isValidProduct) {
    throw new NotFoundError(`No product with id: ${productId}`)
  }
  
  const alreadySubmitted = await Review.findOne({_id:productId, user: req.user.userId})
  
  if (alreadySubmitted) {
    throw new BadRequestError('You have already reviewed the product')
  }
  const userReview = await Review.create(req.body)
  res.status(StatusCodes.OK).json(userReview)
}

const getSingleReview = async (req, res) => {
  const reviewId = req.params.id
  const review = await Review.findOne({_id:reviewId})
  if (!review) {
    throw new NotFoundError(`Review id: ${reviewId} not found`)
  }
  res.status(StatusCodes.OK).json({review})
}

const updateReview = async (req, res) => {
  const reviewId = req.params.id

  const review = await Review.findOne({_id: reviewId})
  
  if (!review) {
    throw new NotFoundError(`Review id: ${reviewId} not found`)
  }
  
  checkPermissions(req.user, review.user)
  // const updatedReview = await Review.findOneAndUpdate({_id: reviewId}, req.body)
  
  review.rating = req.body.rating;
  review.title = req.body.title;
  review.comment = req.body.comment;
  
  await review.save()
  
  const updatedReview = await Review.findOne({_id: reviewId})
  res.status(StatusCodes.OK).json({updatedReview})
}

const deleteReview = async (req, res) => {
  const reviewId = req.params.id
  const review = await Review.findOne({_id: reviewId})

  if (!review) {
    throw new BadRequestError(`Review id: ${reviewId} not found`)
  }

    checkPermissions(req.user, review.user)

    await review.remove()
  res.status(StatusCodes.OK).json({msg: 'Success. Review deleted.'})
}

const getSingleProductReviews = async (req, res) => {
  const productId = req.params.id
  const reviews = await Review.find({product: productId})
  res.status(StatusCodes.OK).json({reviews, count: reviews.length})
}

module.exports = {
  getAllReviews,
  createReview,
  getSingleReview,
  updateReview,
  deleteReview,
  getSingleProductReviews
}