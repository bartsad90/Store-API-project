const { StatusCodes } = require("http-status-codes");
const Product = require("../models/product");
const { BadRequestError, NotFoundError } = require("../errors");
const dotenv = require("dotenv").config();
const path = require("path");

const cloudinary = require("cloudinary").v2;
cloudinary.config({
  secure: true,
});

const getAllProducts = async (req, res) => {
  const products = await Product.find({});
  res.status(StatusCodes.OK).json({ products });
};

const getSingleProduct = async (req, res) => {
  const productId = req.params.id;
  const product = await Product.findOne({ _id: productId }).populate("reviews");

  if (!product) {
    throw new NotFoundError("Product not found");
  }
  res.status(StatusCodes.OK).json({ product });
};

const createProduct = async (req, res) => {
  req.body.user = req.user.userId;
  const product = await Product.create(req.body);
  res.status(StatusCodes.CREATED).json({ product });
};

const updateProduct = async (req, res) => {
  const productId = req.params.id;

  const productToUpdate = await Product.findOneAndUpdate(
    { _id: productId },
    req.body,
  );
  const updatedProduct = await Product.findOne({ _id: productId });

  if (!updatedProduct) {
    throw new NotFoundError("Product not found");
  }

  res.status(StatusCodes.OK).json({ productToUpdate, updatedProduct });
};

const deleteProduct = async (req, res) => {
  const productId = req.params.id;
  const product = await Product.findOne({ _id: productId });

  if (!product) {
    throw new NotFoundError("Product not found");
  }
  await Product.remove(); 
  res.status(StatusCodes.OK).json({ product });
};

const uploadImage = async (req, res) => {
  if (!req.files) {
    throw new BadRequestError("Choose an image to upload");
  }

  const productImage = req.files.image;

  if (!productImage.mimetype.startsWith("image")) {
    throw new BadRequestError("Wrong file type. Please upload an image");
  }
  const maxSize = 1024 * 1024;

  if (productImage.size > maxSize) {
    throw new BadRequestError("Upload a file smaller than 1MB");
  }

  const imagePath = path.join(
    __dirname,
    "../public/uploads/" + `${productImage.name}`,
  );

  await productImage.mv(imagePath);

  res.status(StatusCodes.OK).json({ image: `/uploads/${productImage.name}` });
};

module.exports = {
  getAllProducts,
  getSingleProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadImage,
};
