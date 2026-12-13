# Secure Connect and Communication Platform (Web Dev III - Lab 4)

A backend security and real-time communication application built strictly with **Node.js**, **Express.js**, **JWT (`jsonwebtoken`)**, **bcrypt**, **dotenv**, **Socket.IO**, and **MongoDB (`mongoose`)**.

## Setup & Run Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (already included with default local settings):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/secure_connect_db
   JWT_SECRET=super_secret_jwt_key_lab4_webdev3
   JWT_EXPIRES_IN=1d
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open `http://localhost:5000` in your browser or test endpoints via Postman.
