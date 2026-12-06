const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Checkout cart with mock payment, deduct stock, create order
// @route   POST /api/orders/checkout
const checkoutOrder = async (req, res, next) => {
  try {
    const { shippingAddress } = req.body;

    if (!shippingAddress || !shippingAddress.trim()) {
      res.status(400);
      throw new Error('Shipping / Hostel delivery address is required');
    }

    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    // 1. Validate stock & availability for every item before making any changes
    const itemsSnapshot = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const product = item.productId;
      if (!product || !product.isActive) {
        res.status(400);
        throw new Error('One or more items in your cart are no longer available');
      }
      if (item.quantity > product.stock) {
        res.status(400);
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}`
        );
      }

      itemsSnapshot.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });

      totalAmount += product.price * item.quantity;
    }

    // 2. Deduct stock from each product
    for (const item of itemsSnapshot) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    // 3. Create the Order record
    const order = await Order.create({
      userId: req.user._id,
      itemsSnapshot,
      totalAmount: Number(totalAmount.toFixed(2)),
      shippingAddress: shippingAddress.trim(),
      paymentStatus: 'Mock Paid',
      orderStatus: 'Placed',
    });

    // 4. Clear user's cart
    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Get orders for the logged-in customer
// @route   GET /api/orders/my
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders across all users (Admin)
// @route   GET /api/orders
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by ID (Owner or Admin only)
// @route   GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email phone');
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Ownership check: Customer can only view their own order; Admin can view all
    const isOwner = order.userId._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const allowedStatuses = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

    if (!allowedStatuses.includes(orderStatus)) {
      res.status(400);
      throw new Error('Invalid order status');
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Restock items if transitioning to Cancelled for the first time
    if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.itemsSnapshot) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
    }

    order.orderStatus = orderStatus;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkoutOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
};
