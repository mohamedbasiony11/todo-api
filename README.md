# Todo API

A secure REST API for managing personal todos, built with **Node.js**, **Express**, and **MongoDB**.
Each user signs up, logs in with a JWT, and can only see and manage their own todos.

## Features

- **Authentication**: signup and login with JWT; passwords hashed with bcrypt
- **Authorization**: every user can only read, edit, and delete their own todos
- **Full CRUD** for todos
- **Pagination**: `?page=` and `?limit=` with total count and total pages
- **Filtering**: by status with `?completed=true|false`
- **Validation**: request bodies and query params validated with Joi, with clear per-field errors
- **Centralized error handling**: one consistent error response format
- **Security**: Helmet security headers, rate limiting (stricter on login), request body size limit

## Tech Stack

- Node.js and Express
- MongoDB (official `mongodb` driver)
- Joi (validation)
- jsonwebtoken and bcrypt (auth)
- Helmet and express-rate-limit (security)

## Getting Started

### Prerequisites

- Node.js 18 or later
- MongoDB running locally, or a MongoDB Atlas connection string

### Installation

```bash
git clone https://github.com/mohamedbasiony11/todo-api.git
cd todo-api
npm install
```

### Environment variables

Copy `.env.example` to `.env` and fill in the values:

```
MONGO_URI=mongodb://localhost:27017
PORT=5890
JWT_SECRET=your_secret_here
```

To generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Run

```bash
node app
```

The server starts on `http://localhost:5890`.

### Run with Docker

```bash
docker compose up --build
```

This starts the API and MongoDB together. No local Node.js or MongoDB needed.

## API Endpoints

### Auth

| Method | Endpoint       | Auth | Description                     |
|--------|----------------|------|---------------------------------|
| POST   | `/auth/signup` | No   | Create a new account            |
| POST   | `/auth/login`  | No   | Log in and receive a JWT        |

### Todos

All todo endpoints require the header `Authorization: Bearer <token>`.

| Method | Endpoint     | Description                                         |
|--------|--------------|-----------------------------------------------------|
| POST   | `/todo`      | Create a todo                                       |
| GET    | `/todo`      | Get your todos (supports pagination and filtering)  |
| GET    | `/todo/:id`  | Get a single todo                                   |
| PATCH  | `/todo/:id`  | Update a todo's text and/or completed status        |
| DELETE | `/todo/:id`  | Delete a todo                                       |

### Query parameters for `GET /todo`

| Param       | Type    | Default | Description                     |
|-------------|---------|---------|---------------------------------|
| `page`      | number  | 1       | Page number (min 1)             |
| `limit`     | number  | 10      | Todos per page (1 to 10)        |
| `completed` | boolean | none    | Filter by status (`true`/`false`) |

## Examples

### Sign up

`POST /auth/signup`

```json
{
  "firstname": "Mohamed",
  "lastname": "Ali",
  "email": "mohamed@example.com",
  "password": "12345678",
  "Cpassword": "12345678"
}
```

### Log in

`POST /auth/login`

```json
{
  "email": "mohamed@example.com",
  "password": "12345678"
}
```

Response `200`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "6b1e069c87d0996d5d14ecc3",
    "firstname": "Mohamed",
    "lastname": "Ali",
    "email": "mohamed@example.com"
  }
}
```

### Get todos with pagination

`GET /todo?page=2&limit=10`

Response `200`:

```json
{
  "data": [
    {
      "_id": "6b1e2f033ad2be0b77188b90",
      "todo": "buy groceries",
      "completed": false,
      "userId": "6b1e069c87d0996d5d14ecc3",
      "createdAt": "2026-12-13T05:37:07.172Z",
      "updatedAt": "2026-12-13T05:37:07.172Z"
    }
  ],
  "pagination": {
    "page": 2,
    "limit": 10,
    "total": 13,
    "totalPages": 2
  }
}
```

### Mark a todo as completed

`PATCH /todo/:id`

```json
{ "completed": true }
```

## Error Format

Every error follows the same shape:

```json
{
  "success": false,
  "message": "validation failed",
  "errors": [
    { "field": "email", "message": "email must be a valid email" }
  ]
}
```

| Status | Meaning                                          |
|--------|--------------------------------------------------|
| 400    | Invalid input (validation, bad id, invalid JSON) |
| 401    | Missing, invalid, or expired token               |
| 404    | Todo or route not found                          |
| 409    | Email already registered                         |
| 413    | Request body too large                           |
| 429    | Too many requests                                |
| 500    | Internal server error                            |

## Project Structure

```
├── app.js                  # Entry point: starts the server
├── db.js                   # MongoDB connection
└── src/
    ├── app.controller.js   # Middleware, routes, 404 and error handlers
    ├── controller/         # Route handlers (auth, todo)
    ├── service/            # Business logic and database queries
    ├── middlewares/        # Auth (JWT) middleware
    ├── validation/         # Joi schemas and validate middleware
    └── utils/              # Token helpers
```