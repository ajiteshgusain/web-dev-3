# Campus Book & Stationery Store (Capstone Project 3)

A full-stack MERN (MongoDB, Express.js, React + Vite, Node.js) e-commerce platform built for a university campus bookstore. Students can browse textbooks and stationery, filter by category, manage a persistent database-backed shopping cart, place orders with a simulated mock payment step, and track fulfillment statuses. Admins can manage products, categories, stock, and order statuses.

---

## Features

- **Authentication & Role-Based Authorization**: JWT-based login/registration with `bcryptjs` password hashing and `customer` / `admin` roles enforced on both backend APIs and React routes.
- **Product Discovery**: Search by keyword and filter by category with real-time stock indicators, loading states, and empty states.
- **Database-Backed Cart**: Persistent per-user cart stored in MongoDB with live stock validation and quantity adjustments.
- **Mock Checkout & Stock Deduction**: Clear simulated payment flow (no real card details collected) that validates stock, snapshots item prices, deducts inventory, clears the cart, and creates an order record.
- **Order Tracking**: Customers view order history and step-by-step fulfillment progress (`Placed` -> `Confirmed` -> `Shipped` -> `Delivered` or `Cancelled`).
- **Admin Dashboard**: Tabbed interface to create/edit/delete products, manage categories, monitor low stock, and update order statuses (with automatic restocking on cancellation).

---

## Tech Stack

- **Frontend**: React 18 (Vite), React Router v6, Axios, Tailwind CSS
- **Backend**: Node.js, Express.js, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`
- **Database**: MongoDB

---

### Folder Structure

```text
campus-book-stationery-store/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── README.md
```

---

## Environment Variables

### Backend (`server/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Express server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/campus_store` |
| `JWT_SECRET` | Secret key for signing JWTs | `super_secret_campus_key_change_me` |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:5173` |

### Frontend (`client/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL for backend REST API | `http://localhost:5000/api` |

---

## Setup & Local Installation

1. **Prerequisites**: Ensure Node.js (v18+) and MongoDB are installed and running locally (or use a MongoDB Atlas URI).
2. **Backend Setup**:
   ```bash
   cd server
   npm install
   cp .env.example .env
   npm run seed
   npm run dev
   ```
3. **Frontend Setup** (in a second terminal):
   ```bash
   cd client
   npm install
   cp .env.example .env
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

---

## Demo Credentials (Populated by `npm run seed`)

- **Admin Account**: `admin@campus.edu` / `Admin@123`
- **Customer Account**: `student@campus.edu` / `Student@123`

*(Quick-fill Demo Login buttons are also available on the `/login` page.)*

---

## Database Models (Mongoose)

1. **User**: `name`, `email` (unique), `passwordHash`, `role` (`"customer"` | `"admin"`), `phone`, `address`, `timestamps`
2. **Category**: `name` (unique), `slug` (unique), `description`, `timestamps`
3. **Product**: `name`, `description`, `price`, `stock`, `categoryId` (ref `Category`), `imageUrl`, `isActive`, `timestamps`
4. **Cart**: `userId` (ref `User`, unique), `items: [{ productId (ref Product), quantity }]`, `timestamps`
5. **Order**: `userId` (ref `User`), `itemsSnapshot: [{ productId, name, price, quantity }]`, `totalAmount`, `shippingAddress`, `paymentStatus` (`"Mock Paid"`), `orderStatus` (`"Placed"` | `"Confirmed"` | `"Shipped"` | `"Delivered"` | `"Cancelled"`), `timestamps`

---

## REST API Endpoints

### Auth & Profile (`/api/auth`)
- `POST /api/auth/register` — Register a new customer account
- `POST /api/auth/login` — Authenticate user and return JWT
- `GET /api/auth/profile` — Get logged-in user profile *(Protected)*
- `PUT /api/auth/profile` — Update logged-in user profile *(Protected)*

### Categories (`/api/categories`)
- `GET /api/categories` — List all categories *(Public)*
- `POST /api/categories` — Create a category *(Admin)*
- `DELETE /api/categories/:id` — Delete a category *(Admin)*

### Products (`/api/products`)
- `GET /api/products` — List products with `?search=` & `?category=` filters *(Public)*
- `GET /api/products/:id` — Get single product details *(Public)*
- `POST /api/products` — Create a new product *(Admin)*
- `PUT /api/products/:id` — Update a product *(Admin)*
- `DELETE /api/products/:id` — Delete a product *(Admin)*

### Cart (`/api/cart`)
- `GET /api/cart` — Get current user's cart *(Protected)*
- `POST /api/cart/items` — Add item or increment quantity *(Protected)*
- `PUT /api/cart/items/:productId` — Update item quantity *(Protected)*
- `DELETE /api/cart/items/:productId` — Remove item from cart *(Protected)*

### Orders (`/api/orders`)
- `POST /api/orders/checkout` — Validate stock, deduct inventory, and create order *(Protected)*
- `GET /api/orders/my` — Get logged-in customer's orders *(Protected)*
- `GET /api/orders` — Get all orders across platform *(Admin)*
- `GET /api/orders/:id` — Get single order receipt (Owner or Admin) *(Protected)*
- `PUT /api/orders/:id/status` — Update order status *(Admin)*
