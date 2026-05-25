# 📚 School Library Management API

A RESTful API for managing a school library system — authors, books, students, library attendants, and borrowing/returning operations.

**Tech Stack:** Node.js · Express.js · MongoDB · Mongoose · JWT

---

## 🚀 Setup Steps

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd library-system
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env` and set your values:
```
PORT=3000
MONGO_URI=mongodb://localhost:27017/library-system
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

### 4. Start the server
```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:3000`

---

## 📁 Project Structure

```
library-system/
├── config/
│   └── db.js                 # MongoDB connection
├── controllers/
│   ├── authorController.js   # Author CRUD
│   ├── bookController.js     # Book CRUD + borrow/return
│   ├── studentController.js  # Student CRUD
│   └── attendantController.js# Attendant CRUD + JWT login
├── middleware/
│   ├── auth.js               # JWT authentication middleware
│   └── validate.js           # express-validator rules
├── models/
│   ├── Author.js
│   ├── Book.js
│   ├── Student.js
│   └── LibraryAttendant.js
├── routes/
│   ├── authorRoutes.js
│   ├── bookRoutes.js
│   ├── studentRoutes.js
│   └── attendantRoutes.js
├── .env.example
├── package.json
├── README.md
└── server.js
```

---

## 📖 API Documentation

### Base URL
```
http://localhost:3000
```

All responses follow this format:
```json
{
  "success": true | false,
  "data": { ... }   // or "message" on error
}
```

---

### 👤 Authors

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/authors` | Create a new author |
| GET | `/authors` | Get all authors |
| GET | `/authors/:id` | Get a single author |
| PUT | `/authors/:id` | Update an author |
| DELETE | `/authors/:id` | Delete an author |

**POST /authors**
```json
{
  "name": "Chinua Achebe",
  "bio": "Nigerian novelist and poet, best known for Things Fall Apart."
}
```

---

### 📗 Books

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/books` | Create a new book |
| GET | `/books` | Get all books (pagination + search) |
| GET | `/books/:id` | Get a single book (populated) |
| PUT | `/books/:id` | Update a book |
| DELETE | `/books/:id` | Delete a book |
| POST | `/books/:id/borrow` | Borrow a book |
| POST | `/books/:id/return` | Return a book |

**POST /books**
```json
{
  "title": "Things Fall Apart",
  "isbn": "978-0-385-47454-2",
  "authors": ["<authorId>"]
}
```

**GET /books — Query Parameters**

| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 10) |
| `title` | string | Search by title (case-insensitive) |
| `author` | string | Search by author name |
| `overdue` | boolean | Filter overdue books (`true`) |

Example: `GET /books?page=1&limit=5&title=things&overdue=false`

**GET /books/:id — Response when book is OUT**
```json
{
  "success": true,
  "data": { ... },
  "borrowingInfo": {
    "student": { "name": "...", "email": "...", ... },
    "issuedBy": { "name": "...", "staffId": "...", ... },
    "returnDate": "2026-04-01T00:00:00.000Z",
    "isOverdue": false
  }
}
```

**POST /books/:id/borrow**
```json
{
  "studentId": "<student_ObjectId>",
  "attendantId": "<attendant_ObjectId>",
  "returnDate": "2026-04-01"
}
```

**POST /books/:id/return** — No body required.

---

### 🎓 Students

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/students` | Create a student |
| GET | `/students` | Get all students |
| GET | `/students/:id` | Get a single student |

**POST /students**
```json
{
  "name": "Amara Okafor",
  "email": "amara@school.edu",
  "studentId": "STU-2024-001"
}
```

---

### 🏫 Library Attendants

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/attendants` | Create an attendant |
| GET | `/attendants` | Get all attendants |
| POST | `/attendants/login` | Login & get JWT token *(Bonus)* |

**POST /attendants**
```json
{
  "name": "Ngozi Adeyemi",
  "staffId": "STAFF-001",
  "email": "ngozi@library.edu",
  "password": "securepassword"
}
```

**POST /attendants/login**
```json
{
  "email": "ngozi@library.edu",
  "password": "securepassword"
}
```
Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "data": { ... }
}
```

---

## ✨ Bonus Features Implemented

- ✅ **Pagination** — `GET /books?page=1&limit=10`
- ✅ **Search** — by title (`?title=`) or author name (`?author=`)
- ✅ **Duplicate ISBN prevention** — returns 400 on duplicate
- ✅ **Input validation** — via `express-validator` middleware
- ✅ **Overdue check** — virtual `isOverdue` field on books + `?overdue=true` filter
- ✅ **JWT Authentication** — attendants can log in; `protect` middleware available for protected routes

---

## 🧪 Testing with Postman

Import the following base URL into Postman: `http://localhost:3000`

Suggested test flow:
1. `POST /authors` — create 1–2 authors
2. `POST /books` — create a book using author IDs
3. `POST /students` — create a student
4. `POST /attendants` — create an attendant
5. `POST /books/:id/borrow` — borrow the book
6. `GET /books/:id` — verify borrowingInfo is returned
7. `POST /books/:id/return` — return the book
8. `GET /books/:id` — verify book is back IN
