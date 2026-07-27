# The Register — Student Management System (Mini Project)

A full-stack mini project for managing student records: add, view, edit, delete,
and search students. Built with a plain HTML/CSS/JS frontend and a Node.js +
Express backend, storing data in a local JSON file (no database setup required).

## Features

- **Add** new student records (name, roll number, class, DOB, email, phone, address)
- **View** all students in a table ("the register")
- **Edit** existing records
- **Delete** records (with a confirmation step)
- **Search** by name, roll number, or class — live, as you type
- Server-side **validation** (required fields, email format, duplicate roll numbers)
- Fully responsive layout (works on mobile)

## Tech stack

- **Backend:** Node.js, Express
- **Frontend:** HTML, CSS, vanilla JavaScript (fetch API)
- **Storage:** `data/students.json` (flat file — easy to inspect, no DB install needed)

## Project structure

```
student-management-system/
├── server.js              # Express server + REST API
├── package.json
├── data/
│   └── students.json      # Data store (auto-created/updated)
└── public/
    ├── index.html          # UI markup
    ├── style.css           # Styling (ledger/register theme)
    └── script.js           # Frontend logic (calls the API)
```

## Setup & run

1. Make sure [Node.js](https://nodejs.org) (v16+) is installed.
2. Open a terminal in this folder and install dependencies:
   ```
   npm install
   ```
3. Start the server:
   ```
   npm start
   ```
4. Open your browser at:
   ```
   http://localhost:3000
   ```

The app will create/read `data/students.json` automatically — no database
setup needed.

## API reference

| Method | Endpoint              | Description                          |
|--------|------------------------|---------------------------------------|
| GET    | `/api/students`        | List all students (`?search=term` to filter) |
| GET    | `/api/students/:id`    | Get one student                      |
| POST   | `/api/students`        | Create a student                     |
| PUT    | `/api/students/:id`    | Update a student                     |
| DELETE | `/api/students/:id`    | Delete a student                     |

Example request body for `POST`/`PUT`:
```json
{
  "name": "Aditi Sharma",
  "rollNo": "10B-014",
  "className": "Grade 10 - B",
  "dob": "2009-04-12",
  "email": "aditi@example.com",
  "phone": "9876543210",
  "address": "12 Lake View Road"
}
```

## Ideas for extending this project (great for a viva / report)

- Swap the JSON file for a real database (SQLite/MySQL) using an ORM
- Add authentication so only teachers/admins can edit records
- Add attendance tracking or grade/marks management linked to each student
- Add CSV export/import of student records
- Add pagination for large student lists
- Add file upload for student photos

## Notes for your report

- **Architecture:** 3-tier — presentation (HTML/CSS/JS), application logic
  (Express routes in `server.js`), data (JSON file, swappable for a DB).
- **CRUD mapping:** Create → `POST`, Read → `GET`, Update → `PUT`, Delete → `DELETE`,
  following REST conventions.
- **Validation:** happens server-side in `validateStudent()` in `server.js`,
  so it can't be bypassed by disabling frontend JavaScript.
