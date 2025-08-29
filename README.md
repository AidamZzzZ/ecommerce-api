# E-commerce API

A robust, modular RESTful API for e-commerce applications, built with **TypeScript**, **Node.js**, **Express**, **Prisma**, **Zod**, and tested with **Vitest**. This API provides endpoints for authentication, product management, categories, comments, and shopping cart operations.

---

## Table of Contents
- [Technologies Used](#technologies-used)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
  - [Authentication](#authentication)
  - [Products](#products)
  - [Categories](#categories)
  - [Cart](#cart)
  - [Comments](#comments)
- [Validation](#validation)
- [Testing](#testing)
- [License](#license)

---

## Technologies Used
- **TypeScript**: Type safety and modern JavaScript features
- **Node.js**: JavaScript runtime
- **Express**: Web framework for building REST APIs
- **Prisma**: Type-safe ORM for database access
- **Zod**: Schema validation for request payloads
- **Vitest**: Fast unit and integration testing

---

## Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd ecommerce-api
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   - Create a `.env` file in the root directory with the following variables:
     ```env
     DATABASE_URL="file:./prisma/dev.db"
     JWT_SECRET="your_jwt_secret"
     ```
4. **Run database migrations:**
   ```bash
   npx prisma migrate deploy
   # or for development
   npx prisma migrate dev
   ```
5. **Start the development server:**
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:3000`.

---

## Environment Variables
- `DATABASE_URL`: Path or connection string for your database (SQLite by default).
- `JWT_SECRET`: Secret key for signing JWT tokens.

---

## Database Schema
The API uses the following main models (see `prisma/schema.prisma`):
- **User**: id, name, email, password (hashed), role (USER/ADMIN), cart, comments
- **Product**: id, name, description, price, stock, category, comments, cart items
- **Category**: id, name, products
- **Comment**: id, content, rating, user, product
- **Cart**: id, user, items
- **CartItem**: id, quantity, cart, product

---

## API Endpoints

### Authentication
- **POST `/api/auth/register`**: Register a new user
  - Body: `{ name, email, password }`
  - Validates input, hashes password, creates user and cart
- **POST `/api/auth/login`**: Authenticate user
  - Body: `{ email, password }`
  - Returns JWT token (in cookie) and user info

### Products
- **GET `/api/products`**: List all products
- **GET `/api/products/:id`**: Get product by ID (with category and comments)
- **POST `/api/products`**: Create product *(admin only)*
  - Requires authentication and admin role
  - Body: `{ name, description, price, stock, categoryId }`
- **PUT `/api/products/:id`**: Update product *(admin only)*
  - Requires authentication and admin role
- **DELETE `/api/products/:id`**: Delete product *(admin only)*
  - Requires authentication and admin role

### Categories
- **GET `/api/categories`**: List all categories
- **POST `/api/categories`**: Create category *(admin only)*
  - Requires authentication and admin role
  - Body: `{ name }`
- **DELETE `/api/categories/:id`**: Delete category by ID *(admin only)*

### Cart
- **GET `/api/cart`**: Get current user's cart (requires authentication)
- **POST `/api/cart/items`**: Add item to cart (requires authentication)
  - Body: `{ quantity, productId }`
- **PUT `/api/cart/items/:id`**: Update cart item quantity (requires authentication)
  - Body: `{ quantity }`
- **DELETE `/api/cart/items/:id`**: Remove item from cart (requires authentication)

### Comments
- **GET `/api/products/:id/comments`**: List comments for a product
- **POST `/api/products/:id/comments`**: Add comment to product (requires authentication)
  - Body: `{ content, rating }`
- **DELETE `/api/products/comments/:id`**: Delete comment (only by owner, requires authentication)

---

## Validation
All request payloads are validated using **Zod** schemas. Invalid requests return a `400` error with details.

---

## Authentication & Authorization
- JWT-based authentication. Tokens are sent via HTTP-only cookies.
- Some endpoints require authentication (`authMiddleware`).
- Admin-only endpoints require `adminMiddleware` (user must have `ADMIN` role).

---

## Testing
- Tests are written using **Vitest** and **Supertest**.
- To run tests:
  ```bash
  npm test
  ```
- Tests cover authentication, product, cart, and comment flows.

---

## License
This project is licensed under the ISC License.
