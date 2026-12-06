const Product = require('../models/Product');
const Category = require('../models/Category');

// @desc    Get all products (supports ?search= & ?category= & ?includeInactive=true)
// @route   GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const { search, category, includeInactive } = req.query;
    const filter = {};

    // By default, storefront only shows active products
    if (includeInactive !== 'true') {
      filter.isActive = true;
    }

    if (category) {
      filter.categoryId = category;
    }

    if (search && search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const products = await Product.find(filter)
      .populate('categoryId', 'name slug')
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'categoryId',
      'name slug'
    );
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new product (Admin)
// @route   POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, stock, categoryId, imageUrl, isActive } = req.body;

    if (!name || !description || price === undefined || stock === undefined || !categoryId) {
      res.status(400);
      throw new Error('Name, description, price, stock, and category are required');
    }

    if (Number(price) < 0 || Number(stock) < 0) {
      res.status(400);
      throw new Error('Price and stock must be non-negative numbers');
    }

    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      res.status(404);
      throw new Error('Selected category does not exist');
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      stock: Number(stock),
      categoryId,
      imageUrl:
        imageUrl?.trim() ||
        'https://placehold.co/400x300/e2e8f0/1e293b?text=Campus+Store+Item',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    const populated = await product.populate('categoryId', 'name slug');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing product (Admin)
// @route   PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const { name, description, price, stock, categoryId, imageUrl, isActive } = req.body;

    if (price !== undefined && Number(price) < 0) {
      res.status(400);
      throw new Error('Price cannot be negative');
    }
    if (stock !== undefined && Number(stock) < 0) {
      res.status(400);
      throw new Error('Stock cannot be negative');
    }

    product.name = name?.trim() || product.name;
    product.description = description?.trim() || product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.stock = stock !== undefined ? Number(stock) : product.stock;
    product.categoryId = categoryId || product.categoryId;
    product.imageUrl = imageUrl?.trim() || product.imageUrl;
    if (isActive !== undefined) {
      product.isActive = Boolean(isActive);
    }

    const updated = await product.save();
    const populated = await updated.populate('categoryId', 'name slug');
    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product (Admin)
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
