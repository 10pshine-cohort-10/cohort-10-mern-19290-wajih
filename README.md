# NotesHub — MERN (NodeJS + ReactJS) Full-Stack Application

A production-ready full-stack web application that allows users to create, organize, edit, and delete notes. Built for Cohort 10 assignment by **Wajih Ul Qammar**.

---

## 🚀 Key Features

- **User Authentication & Authorization**:
  - Secure User Signup, Login, and Logout.
  - Passwords hashed with `bcryptjs`.
  - JWT (JSON Web Token) bearer authentication with protected routes.
  - Strict user-level data isolation (users can only access and manage their own notes).

- **Note Management (CRUD & Rich Text)**:
  - Create, read, update, and delete notes.
  - WYSIWYG Rich Text Editor supporting headings (H1, H2), bold, italic, underline, strikethrough, lists, blockquotes, and undo/redo.
  - Note pinning to keep important notes at the top.
  - Tagging system with tag-based filtering.
  - Real-time search across note titles and content.

- **Application Logging with Pino Logger**:
  - Structured application logging using `pino` and HTTP request/response logging using `pino-http`.
  - Colorized formatting in development (`pino-pretty`) and JSON logging in production.
  - Full request-response cycle and exception logging.

- **Robust Global Exception Handling**:
  - Centralized error handling middleware.
  - Custom `AppError` class with HTTP status codes (400, 401, 403, 404, 409, 500).
  - Handles Mongoose duplicate key errors, validation failures, and malformed tokens.

- **Unit Testing**:
  - **Backend**: Mocha & Chai with Supertest (17 passing tests covering Auth and Notes CRUD).
  - **Frontend**: Jest & React Testing Library (13 passing tests covering Navbar, NoteCard, RichTextEditor, and AuthPage).

- **Code Quality & SonarQube**:
  - Fully typed with TypeScript on both client and server to satisfy CodeRabbit and SonarQube inspection.
  - `sonar-project.properties` configuration included for static code analysis.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | MongoDB with Mongoose ODM |
| **Logger** | Pino, Pino-HTTP, Pino-Pretty |
| **Authentication** | JWT (jsonwebtoken), bcryptjs |
| **Backend Testing** | Mocha, Chai, Supertest, ts-node |
| **Frontend** | React 18, TypeScript, Vite |
| **Icons & UI** | Lucide React, Custom CSS |
| **Frontend Testing** | Jest, React Testing Library, ts-jest |
| **Code Analysis** | SonarQube, CodeRabbit |

---

## 📂 Project Structure

```text
cohort-10-mern-19290-wajih/
├── .coderabbit.yaml               # CodeRabbit configuration
├── .gitignore
├── sonar-project.properties       # SonarQube scanner properties
├── README.md
├── server/                        # Express + TypeScript Backend
│   ├── src/
│   │   ├── config/                # MongoDB connection
│   │   ├── controllers/           # Auth & Note controllers
│   │   ├── middleware/            # Auth, Request Logger, Error Handler
│   │   ├── models/                # User & Note Mongoose models
│   │   ├── routes/                # Express API routes
│   │   ├── utils/                 # Pino logger & AppError
│   │   ├── app.ts                 # Express App setup
│   │   └── server.ts              # Server bootstrapper
│   ├── test/                      # Mocha & Chai test suites
│   ├── tsconfig.json
│   └── package.json
└── client/                        # React + TypeScript Frontend
    ├── src/
    │   ├── __tests__/             # Jest test suites
    │   ├── api/                   # Axios client
    │   ├── components/            # RichTextEditor, NoteCard, NoteModal, Navbar, ProfileModal
    │   ├── context/               # AuthContext
    │   ├── pages/                 # AuthPage, DashboardPage
    │   ├── types/                 # TypeScript interfaces
    │   ├── App.tsx
    │   └── main.tsx
    ├── tsconfig.json
    ├── vite.config.ts
    └── package.json
```

---

## 🏃 Getting Started

### Prerequisites

- Node.js (v20+)
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### 1. Backend Setup

1. Copy `server/.env.example` to `server/.env` and replace the `JWT_SECRET` placeholder with a generated random secret (at least 32 characters):

```bash
cd server
cp .env.example .env
# Edit .env and set a unique 32+ character JWT_SECRET, e.g. generated via:
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

2. Install dependencies and start the server:

```bash
npm install
npm run dev
```

*Server starts on `http://localhost:5000`.*

### 2. Frontend Setup

In a new terminal:

```bash
cd client
npm install
npm run dev
```

*Vite dev server starts on `http://localhost:5173`.*

---

## 🧪 Running Unit Tests

### Backend Tests (Mocha + Chai)

```bash
cd server
npm test
```

### Frontend Tests (Jest + Testing Library)

```bash
cd client
npm test
```

---

## 📡 API Reference

### Auth Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Login and get JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes (Bearer Token) |

### Notes Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/notes` | Create a new note | Yes (Bearer Token) |
| `GET` | `/api/notes` | List user's notes (`?search=...&tag=...`) | Yes (Bearer Token) |
| `GET` | `/api/notes/:id` | Get note by ID | Yes (Bearer Token) |
| `PUT` | `/api/notes/:id` | Update note | Yes (Bearer Token) |
| `DELETE` | `/api/notes/:id` | Delete note | Yes (Bearer Token) |
