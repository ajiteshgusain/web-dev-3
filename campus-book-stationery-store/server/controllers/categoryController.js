const Category = require('../models/Category');
const Product = require('../models/Product');

// Helper to create URL-friendly slugs
const makeSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// @desc    Get all categories
// @route   GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new category (Admin)
// @route   POST /api/categories
const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      res.status(400);
      throw new Error('Category name is required');
    }

    const slug = makeSlug(name);
    const exists = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (exists) {
      res.status(400);
      throw new Error('Category already exists');
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description?.trim() || '',
    });

    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a category (Admin)
// @route   DELETE /api/categories/:id
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    // Prevent deleting a category that still has products assigned
    const productCount = await Product.countDocuments({ categoryId: category._id });
    if (productCount > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete category: ${productCount} product(s) still belong to it`
      );
    }

    await category.deleteOne();
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, createCategory, deleteCategory };
