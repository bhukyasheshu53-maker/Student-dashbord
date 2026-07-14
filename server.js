const express = require('express');
const path = require('path');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Database initialization
const db = new sqlite3.Database(path.join(__dirname, 'database.db'));

// Initialize database tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      enrollmentNumber TEXT UNIQUE,
      department TEXT,
      phone TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      courseName TEXT NOT NULL,
      courseCode TEXT NOT NULL,
      credits INTEGER,
      grade TEXT,
      semester INTEGER,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      date TEXT NOT NULL,
      status TEXT CHECK(status IN ('Present', 'Absent', 'Leave')),
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);
});

// Registration endpoint
app.post('/api/register', async (req, res) => {
  const { name, email, password, enrollmentNumber, department, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (name, email, password, enrollmentNumber, department, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, enrollmentNumber, department, phone],
      function (err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email or enrollment number already exists' });
          }
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ 
          message: 'User registered successfully', 
          userId: this.lastID 
        });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    try {
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          enrollmentNumber: user.enrollmentNumber,
          department: user.department,
          phone: user.phone
        }
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
});

// Get user details
app.get('/api/user/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT id, name, email, enrollmentNumber, department, phone, createdAt FROM users WHERE id = ?', [id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  });
});

// Get user courses
app.get('/api/user/:id/courses', (req, res) => {
  const { id } = req.params;

  db.all('SELECT * FROM courses WHERE userId = ?', [id], (err, courses) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(courses);
  });
});

// Add a new course
app.post('/api/user/:id/courses', (req, res) => {
  const { id } = req.params;
  const { courseName, courseCode, credits, grade, semester } = req.body;

  if (!courseName || !courseCode) {
    return res.status(400).json({ error: 'Course name and code are required' });
  }

  db.run(
    'INSERT INTO courses (userId, courseName, courseCode, credits, grade, semester) VALUES (?, ?, ?, ?, ?, ?)',
    [id, courseName, courseCode, credits, grade, semester],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        message: 'Course added successfully',
        courseId: this.lastID
      });
    }
  );
});

// Delete a course
app.delete('/api/courses/:courseId', (req, res) => {
  const { courseId } = req.params;

  db.run('DELETE FROM courses WHERE id = ?', [courseId], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ message: 'Course deleted successfully' });
  });
});

// Get attendance
app.get('/api/user/:id/attendance', (req, res) => {
  const { id } = req.params;

  db.all('SELECT * FROM attendance WHERE userId = ? ORDER BY date DESC LIMIT 30', [id], (err, attendance) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(attendance);
  });
});

// Add attendance
app.post('/api/user/:id/attendance', (req, res) => {
  const { id } = req.params;
  const { date, status } = req.body;

  if (!date || !status) {
    return res.status(400).json({ error: 'Date and status are required' });
  }

  db.run(
    'INSERT INTO attendance (userId, date, status) VALUES (?, ?, ?)',
    [id, date, status],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        message: 'Attendance recorded successfully',
        attendanceId: this.lastID
      });
    }
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
