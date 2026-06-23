# School Management System

A full-stack school management web application built with the **MERN stack** (MongoDB, Express, React, Node.js). Supports three user roles — Admin, Teacher, and Student — each with a dedicated dashboard and feature set.

## Features

### Admin
- Dashboard with attendance trend charts and fee summary stats
- Full CRUD for Students, Teachers, Classes, and Subjects
- Mark attendance for any class on any date (bulk save)
- Record and manage exam grades
- Fee management — create records, record payments, generate receipts
- Role-based access control across all routes

### Teacher
- Dashboard showing assigned classes and student count
- Mark daily attendance for their classes
- Enter and view grades per class

### Student
- Personal dashboard with attendance %, recent grades, and pending fees
- Monthly attendance history with status breakdown
- Grades grouped by subject and exam type
- Fee records with payment status and receipt numbers

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Charts | Recharts |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Notifications | react-hot-toast |

## Project Structure

```
school-management-system/
├── backend/
│   ├── src/
│   │   ├── models/          # Mongoose schemas
│   │   │   ├── User.js
│   │   │   ├── Student.js
│   │   │   ├── Teacher.js
│   │   │   ├── Class.js
│   │   │   ├── Subject.js
│   │   │   ├── Attendance.js
│   │   │   ├── Grade.js
│   │   │   └── Fee.js
│   │   ├── routes/          # Express REST routes
│   │   │   ├── auth.js
│   │   │   ├── students.js
│   │   │   ├── teachers.js
│   │   │   ├── classes.js
│   │   │   ├── subjects.js
│   │   │   ├── attendance.js
│   │   │   ├── grades.js
│   │   │   ├── fees.js
│   │   │   └── dashboard.js
│   │   ├── middleware/
│   │   │   └── auth.js      # JWT protect + role authorize
│   │   ├── seed.js          # Demo data seeder
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/             # Axios instance with interceptors
    │   ├── context/         # Auth context (login/logout/me)
    │   ├── components/
    │   │   └── layout/      # Sidebar, Header, Layout
    │   └── pages/
    │       ├── admin/       # Dashboard, Students, Teachers, Classes, Subjects, Attendance, Grades, Fees
    │       ├── teacher/     # Dashboard, Attendance, Grades
    │       └── student/     # Dashboard, Attendance, Grades, Fees
    ├── vite.config.js
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local install or Docker)

### 1. Clone the repo

```bash
git clone https://github.com/pintuyadav5468/school-management-system.git
cd school-management-system
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` if needed (defaults work for local MongoDB):

```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/school_management
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
```

### 3. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Seed demo data

```bash
cd backend && npm run seed
```

### 5. Start the servers

```bash
# Terminal 1 — Backend (http://localhost:5001)
cd backend && npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Using Docker for MongoDB

```bash
docker run -d --name school-mongo -p 27017:27017 mongo:7
```

## Demo Credentials

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| Admin   | admin@school.edu         | admin123    |
| Teacher | teacher@school.edu       | teacher123  |
| Student | student@school.edu       | student123  |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current user + profile |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Students
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/students` | Admin, Teacher |
| POST | `/api/students` | Admin |
| PUT | `/api/students/:id` | Admin |
| DELETE | `/api/students/:id` | Admin |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance` | Filter by class/date |
| GET | `/api/attendance/student/:id` | Student's own records |
| POST | `/api/attendance/bulk` | Bulk mark for a class |

### Grades
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/grades` | Filter by class/subject/term |
| GET | `/api/grades/student/:id` | Student's results |
| POST | `/api/grades` | Add single grade |
| POST | `/api/grades/bulk` | Bulk grade insert |

### Fees
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/fees` | All fees with summary |
| GET | `/api/fees/student/:id` | Student fee records |
| POST | `/api/fees` | Create fee record |
| PUT | `/api/fees/:id/pay` | Record payment + receipt |

## Grade Scale

| Grade | Percentage |
|-------|-----------|
| A+    | 90 – 100% |
| A     | 80 – 89%  |
| B+    | 70 – 79%  |
| B     | 60 – 69%  |
| C+    | 50 – 59%  |
| C     | 40 – 49%  |
| F     | Below 40% |

## License

MIT
