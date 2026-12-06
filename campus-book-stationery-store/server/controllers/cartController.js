const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper to fetch populated cart or create an empty one
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId }).populate('items.productId');
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
    cart = await Cart.findById(cart._id).populate('items.productId');
  }
  // Filter out any items whose product was deleted from DB
  const validItems = cart.items.filter((item) => item.productId !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }
  return cart;
};

// @desc    Get current user's cart
// @route   GET /api/cart
const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart or increment quantity
// @route   POST /api/cart/items
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Number(quantity);

    if (!productId || qty < 1) {
      res.status(400);
      throw new Error('Valid productId and quantity (>= 1) are required');
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      res.status(404);
      throw new Error('Product not found or unavailable');
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    const newQuantity =
      existingIndex > -1 ? cart.items[existingIndex].quantity + qty : qty;

    if (newQuantity > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} unit(s) available in stock`);
    }

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity = newQuantity;
    } else {
      cart.items.push({ productId, quantity: qty });
    }

    await cart.save();
    const updatedCart = await getOrCreateCart(req.user._id);
    res.json(updatedCart);
  } catch (error) {
    next(error);
  }
};

// @desc    Update exact quantity of a cart item
// @route   PUT /api/cart/items/:productId
const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const qty = Number(req.body.quantity);

    if (qty < 1) {
      res.status(400);
      throw new Error('Quantity must be at least 1');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (qty > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} unit(s) available in stock`);
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    const item = cart.items.find((i) => i.productId.toString() === productId);
    if (!item) {
      res.status(404);
      throw new Error('Item not found in cart');
    }

    item.quantity = qty;
    await cart.save();

    const updatedCart = await getOrCreateCart(req.user._id);
    res.json(updatedCart);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:productId
const removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ userId: req.user._id });

    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter((i) => i.productId.toString() !== productId);
    await cart.save();

    const updatedCart = await getOrCreateCart(req.user._id);
    res.json(updatedCart);
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem };
