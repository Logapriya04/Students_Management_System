// Student Management System — Backend
// Simple Express server with a JSON file as the data store (no database setup needed).

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'students.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---- Helpers ----
function readStudents() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf-8').trim();
  return raw ? JSON.parse(raw) : [];
}

function writeStudents(students) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
}

function nextId(students) {
  return students.length ? Math.max(...students.map(s => s.id)) + 1 : 1;
}

function validateStudent(body) {
  const errors = [];
  if (!body.name || !body.name.trim()) errors.push('Name is required.');
  if (!body.rollNo || !body.rollNo.trim()) errors.push('Roll number is required.');
  if (!body.className || !body.className.trim()) errors.push('Class is required.');
  if (body.email && !/^\S+@\S+\.\S+$/.test(body.email)) errors.push('Email looks invalid.');
  return errors;
}

// ---- Routes ----

// Get all students (supports ?search=term across name/rollNo/className)
app.get('/api/students', (req, res) => {
  const students = readStudents();
  const { search } = req.query;
  if (!search) return res.json(students);

  const term = search.toLowerCase();
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(term) ||
    s.rollNo.toLowerCase().includes(term) ||
    s.className.toLowerCase().includes(term)
  );
  res.json(filtered);
});

// Get one student
app.get('/api/students/:id', (req, res) => {
  const students = readStudents();
  const student = students.find(s => s.id === Number(req.params.id));
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  res.json(student);
});

// Create a student
app.post('/api/students', (req, res) => {
  const errors = validateStudent(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const students = readStudents();
  const { name, rollNo, className, email = '', phone = '', dob = '', address = '' } = req.body;

  // Prevent duplicate roll numbers
  if (students.some(s => s.rollNo.toLowerCase() === rollNo.toLowerCase())) {
    return res.status(400).json({ errors: ['A student with this roll number already exists.'] });
  }

  const newStudent = {
    id: nextId(students),
    name: name.trim(),
    rollNo: rollNo.trim(),
    className: className.trim(),
    email: email.trim(),
    phone: phone.trim(),
    dob: dob.trim(),
    address: address.trim(),
    createdAt: new Date().toISOString(),
  };

  students.push(newStudent);
  writeStudents(students);
  res.status(201).json(newStudent);
});

// Update a student
app.put('/api/students/:id', (req, res) => {
  const errors = validateStudent(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const students = readStudents();
  const idx = students.findIndex(s => s.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Student not found.' });

  const { name, rollNo, className, email = '', phone = '', dob = '', address = '' } = req.body;

  // Prevent duplicate roll numbers (excluding self)
  if (students.some(s => s.rollNo.toLowerCase() === rollNo.toLowerCase() && s.id !== students[idx].id)) {
    return res.status(400).json({ errors: ['A student with this roll number already exists.'] });
  }

  students[idx] = {
    ...students[idx],
    name: name.trim(),
    rollNo: rollNo.trim(),
    className: className.trim(),
    email: email.trim(),
    phone: phone.trim(),
    dob: dob.trim(),
    address: address.trim(),
  };

  writeStudents(students);
  res.json(students[idx]);
});

// Delete a student
app.delete('/api/students/:id', (req, res) => {
  const students = readStudents();
  const idx = students.findIndex(s => s.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Student not found.' });

  const [removed] = students.splice(idx, 1);
  writeStudents(students);
  res.json(removed);
});

app.listen(PORT, () => {
  console.log(`Student Management System running at http://localhost:${PORT}`);
});
