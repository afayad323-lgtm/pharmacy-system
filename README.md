# Pharmacy Management System

Backend API for a Pharmacy Management System built with Node.js, Express, MySQL, and JWT Authentication.

## Features

### Authentication
- User Registration
- User Login
- Password Hashing using bcrypt
- JWT Authentication
- Protected Routes

### Authorization
- Role-Based Access Control (RBAC)
- Admin-only routes
- Pharmacist role support

### Users Management
- Get All Users
- Get User By ID
- Update Current User Profile
- Update User Role (Admin Only)
- Delete User (Admin Only)

### Categories Management
- Create Category
- Get All Categories
- Get Category By ID
- Update Category
- Delete Category

### Suppliers Management
- Create Supplier
- Get All Suppliers
- Get Supplier By ID
- Update Supplier
- Delete Supplier

## Tech Stack

- Node.js
- Express.js
- MySQL
- JWT
- bcrypt
- dotenv
- cors

## Project Structure

```text
src/
├── config/
│   └── db.js
│
├── controllers/
│   ├── auth.controllers.js
│   ├── users.controllers.js
│   ├── categories.controllers.js
│   └── suppliers.controllers.js
│
├── middlwares/
│   ├── auth.middlware.js
│   ├── role.middlware.js
│   ├── asyncWrapper.js
│   └── error.middlware.js
│
├── routs/
│   ├── auth.routs.js
│   ├── users.routs.js
│   ├── category.routs.js
│   └── suppliers.routs.js
│
├── utils/
│   └── apiError.js
│
├── app.js
└── server.js
```

## Environment Variables

Create a `.env` file:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=pharmacy_db

JWT_SECRET_KEY=your_secret_key
JWT_EXPIRES_IN=7d
```

## Installation

```bash
git clone <repository-url>

cd pharmacy-system

npm install
```

## Run Development Server

```bash
npm run dev
```

## API Base URL

```text
http://localhost:5000/api
```

## Authentication Endpoints

### Register

```http
POST /api/auth/register
```

### Login

```http
POST /api/auth/login
```

---

## Users Endpoints

### Get All Users

```http
GET /api/users
```

### Get User By ID

```http
GET /api/users/:id
```

### Update Current User

```http
PATCH /api/users/me
```

### Update User Role

```http
PATCH /api/users/:id/role
```

### Delete User

```http
DELETE /api/users/:id
```

---

## Categories Endpoints

### Create Category

```http
POST /api/categories
```

### Get All Categories

```http
GET /api/categories
```

### Get Category By ID

```http
GET /api/categories/:id
```

### Update Category

```http
PATCH /api/categories/:id
```

### Delete Category

```http
DELETE /api/categories/:id
```

---

## Suppliers Endpoints

### Create Supplier

```http
POST /api/suppliers
```

### Get All Suppliers

```http
GET /api/suppliers
```

### Get Supplier By ID

```http
GET /api/suppliers/:id
```

### Update Supplier

```http
PATCH /api/suppliers/:id
```

### Delete Supplier

```http
DELETE /api/suppliers/:id
```

## Current Progress

- [x] Authentication
- [x] Authorization
- [x] Users Module
- [x] Categories Module
- [x] Suppliers Module
- [ ] Medicines Module
- [ ] Inventory Management
- [ ] Sales Module
- [ ] Reports

## Author

Ahmed Fayad
