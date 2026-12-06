require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Cart = require('./models/Cart');
const Order = require('./models/Order');

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data for a clean reset
    await Order.deleteMany();
    await Cart.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    // 1. Seed Users
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const studentPassword = await bcrypt.hash('Student@123', salt);

    const [adminUser, customerUser] = await User.create([
      {
        name: 'Campus Store Manager',
        email: 'admin@campus.edu',
        passwordHash: adminPassword,
        role: 'admin',
        phone: '555-0100',
        address: 'Student Union Building, Room 102',
      },
      {
        name: 'Aarav Sharma',
        email: 'student@campus.edu',
        passwordHash: studentPassword,
        role: 'customer',
        phone: '555-0199',
        address: 'Oakwood Hostel, Block B, Room 214',
      },
    ]);

    // 2. Seed Categories
    const categories = await Category.create([
      {
        name: 'Textbooks & Reference',
        slug: 'textbooks-reference',
        description: 'Core engineering, science, and humanities semester textbooks.',
      },
      {
        name: 'Notebooks & Paper',
        slug: 'notebooks-paper',
        description: 'Spiral notebooks, lab records, graph pads, and sticky notes.',
      },
      {
        name: 'Writing & Pens',
        slug: 'writing-pens',
        description: 'Gel pens, mechanical pencils, highlighters, and markers.',
      },
      {
        name: 'Lab & Desk Gear',
        slug: 'lab-desk-gear',
        description: 'Scientific calculators, geometry sets, lab coats, and organizers.',
      },
    ]);

    // 3. Seed Products
    const products = await Product.create([
      {
        name: 'Introduction to Algorithms (4th Ed.)',
        description: 'Comprehensive computer science textbook covering data structures, graph algorithms, and dynamic programming.',
        price: 54.99,
        stock: 15,
        categoryId: categories[0]._id,
        imageUrl: 'https://placehold.co/400x300/dbeafe/1e3a8a?text=Algorithms+Textbook',
        isActive: true,
      },
      {
        name: 'Engineering Mathematics Vol. 1',
        description: 'First-year calculus, linear algebra, and differential equations reference guide with solved problem sets.',
        price: 32.50,
        stock: 22,
        categoryId: categories[0]._id,
        imageUrl: 'https://placehold.co/400x300/dbeafe/1e3a8a?text=Eng+Math+Vol+1',
        isActive: true,
      },
      {
        name: 'A4 Spiral Ruled Notebook (300 Pages)',
        description: 'Heavyweight 80 GSM bleed-proof ruled paper with durable polypropylene cover and divider tabs.',
        price: 6.50,
        stock: 50,
        categoryId: categories[1]._id,
        imageUrl: 'https://placehold.co/400x300/fef3c7/92400e?text=A4+Spiral+Notebook',
        isActive: true,
      },
      {
        name: 'Hardbound Physics Lab Record Book',
        description: 'Standard university-approved practical notebook with alternating ruled and graph pages.',
        price: 4.99,
        stock: 40,
        categoryId: categories[1]._id,
        imageUrl: 'https://placehold.co/400x300/fef3c7/92400e?text=Lab+Record+Book',
        isActive: true,
      },
      {
        name: 'Fine-Tip Gel Pen Pack (Set of 10)',
        description: '0.5mm quick-dry waterproof ink pens (5 Black, 3 Blue, 2 Red) ideal for fast lecture note-taking.',
        price: 8.99,
        stock: 35,
        categoryId: categories[2]._id,
        imageUrl: 'https://placehold.co/400x300/dcfce7/166534?text=Gel+Pen+Set',
        isActive: true,
      },
      {
        name: 'Pastel Study Highlighter Set (6 Colors)',
        description: 'Chisel-tip non-bleed highlighters gentle on textbook pages.',
        price: 5.49,
        stock: 28,
        categoryId: categories[2]._id,
        imageUrl: 'https://placehold.co/400x300/dcfce7/166534?text=Pastel+Highlighters',
        isActive: true,
      },
      {
        name: 'Scientific Calculator FX-991EX',
        description: 'High-resolution display calculator with 552 functions, matrix/vector math, and solar backup.',
        price: 24.99,
        stock: 12,
        categoryId: categories[3]._id,
        imageUrl: 'https://placehold.co/400x300/f3e8ff/581c87?text=Scientific+Calculator',
        isActive: true,
      },
      {
        name: 'White Cotton Chemistry Lab Coat (Medium)',
        description: '100% breathable cotton knee-length lab coat with button closure and three reinforced pockets.',
        price: 18.00,
        stock: 8,
        categoryId: categories[3]._id,
        imageUrl: 'https://placehold.co/400x300/f3e8ff/581c87?text=Cotton+Lab+Coat',
        isActive: true,
      },
    ]);

    // 4. Seed one sample past order for the demo student
    await Order.create({
      userId: customerUser._id,
      itemsSnapshot: [
        {
          productId: products[2]._id,
          name: products[2].name,
          price: products[2].price,
          quantity: 2,
        },
        {
          productId: products[4]._id,
          name: products[4].name,
          price: products[4].price,
          quantity: 1,
        },
      ],
      totalAmount: 21.99,
      shippingAddress: customerUser.address,
      paymentStatus: 'Mock Paid',
      orderStatus: 'Confirmed',
    });

    console.log('Database seeded successfully!');
    console.log('Admin Login:    admin@campus.edu / Admin@123');
    console.log('Customer Login: student@campus.edu / Student@123');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
