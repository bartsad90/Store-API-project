const { StatusCodes } = require("http-status-codes");
const { BadRequestError, NotFoundError } = require("../errors");
const Product = require("../models/product");
const Order = require("../models/order");
const order = require("../models/order");
const { checkPermissions } = require("../utils");
const fakeStripeAPI = async ({ amount, currency }) => {
  const client_secret = "someRandomValue";
  return { client_secret, amount };
};

const getAllOrders = async (req, res) => {
  const orders = await Order.find({});
  res.status(StatusCodes.OK).json({ orders, count: orders.length });
};

const getSingleOrder = async (req, res) => {
  const { id:orderId } = req.params;
  const order = await Order.findOne({ _id: orderId });
  if (!order) {
    throw new NotFoundError(`Order id: ${orderId} not found`);
  }
  checkPermissions(req.user, order.user);
  res.status(StatusCodes.OK).json({ order });
};

const getCurrentUserOrder = async (req, res) => {
  const orders = await Order.find({ user: req.user.userId });
  res.status(StatusCodes.OK).json({ orders });
};

const createOrder = async (req, res) => {
  const { items: cartItems, tax, shippingFee } = req.body;
  if (!cartItems || cartItems.length < 1) {
    throw new BadRequestError("Your cart is empty. Add products.");
  }
  if (!tax || !shippingFee) {
    throw new BadRequestError("Missing tax and/or shipping fee");
  }

  let subtotal = 0;
  let orderItems = [];
  for (const item of cartItems) {
    const product = await Product.findOne({ _id: item.product });
    if (!product) {
      throw new NotFoundError(`Product id ${item.product} not found`);
    }

    const { name, price, image } = product;
    const { amount } = item;

    subtotal += price * amount;

    const cartItem = { name, price, image, amount, product: item.product };

    orderItems.push(cartItem);
    //const order = await Order.create({orderData})
  }

  const total = subtotal + tax + shippingFee;
  const user = req.user.userId;

  const paymentIntent = await fakeStripeAPI({
    amount: total,
    currency: "usd",
  });
  const clientSecret = paymentIntent.client_secret;

  const orderData = {
    tax,
    shippingFee,
    subtotal,
    total,
    orderItems,
    user,
    clientSecret,
  };

  const order = await Order.create(orderData);

  res.status(StatusCodes.OK).json({ order, clientSecret });
};

const updateOrder = async (req, res) => {
  const { id:orderId } = req.params;
  const { paymentIntentId } = req.body;

  if (!paymentIntentId) {
    throw new BadRequestError('No payment intent id')
  }

  const order = await Order.findOne({ _id: orderId });

  if (!order) {
    throw new NotFoundError(`Order id: ${orderId} not found`);
  }

  checkPermissions(req.user, order.user);

  order.status = "paid";
  order.paymentIntentId = paymentIntentId;

  await order.save();

  res.status(StatusCodes.OK).json({order});
};

module.exports = {
  getAllOrders,
  getSingleOrder,
  getCurrentUserOrder,
  createOrder,
  updateOrder,
};
