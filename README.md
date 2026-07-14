# Student Management System

A comprehensive web-based student management system built with Node.js, Express, and SQLite.

## Features

- **User Authentication**
  - User registration with email verification
  - Secure login with password hashing
  - Session management with localStorage

- **Student Profile**
  - View and manage student information
  - Display enrollment number, department, phone, and joining date

- **Course Management**
  - Add and manage courses
  - Track course codes, credits, semesters, and grades
  - Delete courses as needed

- **Attendance Tracking**
  - View attendance records
  - Track attendance status (Present, Absent, Leave)

- **Responsive Design**
  - Works seamlessly on desktop and mobile devices
  - Modern UI with gradient styling

## Project Structure

```
student management/
├── server.js              # Express server
├── package.json          # Dependencies
├── database.db           # SQLite database (auto-created)
└── public/
    ├── index.html        # Login & Registration page
    ├── dashboard.html    # Dashboard page
    ├── style.css         # Styling
    ├── script.js         # Auth page scripts
    └── dashboard.js      # Dashboard page scripts
```

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## Installation

1. **Extract the project files** to your desired location

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

   The server will run on `http://localhost:3000`

## Usage

### First Time Setup

1. Open your browser and navigate to `http://localhost:3000`

2. **Create an Account**:
   - Click on "Register here"
   - Fill in your details:
     - Full Name (required)
     - Email (required, must be unique)
     - Password (required, min 6 characters)
     - Enrollment Number (optional)
     - Department (optional)
     - Phone Number (optional)
   - Click "Register"

3. **Login**:
   - Return to login form
   - Enter your email and password
   - Click "Login"

### Dashboard Navigation

After logging in, you'll have access to:

#### 1. Profile Tab
- View your student information
- See your enrollment details, department, and joining date

#### 2. Courses Tab
- View all your enrolled courses
- Add new courses by clicking "+ Add Course"
- Enter course details:
  - Course Name (required)
  - Course Code (required)
  - Credits
  - Semester
  - Grade
- Delete courses by clicking the × button on the course card

#### 3. Attendance Tab
- View your attendance records
- See attendance status (Present, Absent, Leave)
- Records are displayed in reverse chronological order

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user

### User
- `GET /api/user/:id` - Get user details
- `GET /api/user/:id/courses` - Get user's courses
- `POST /api/user/:id/courses` - Add a course
- `DELETE /api/courses/:courseId` - Delete a course
- `GET /api/user/:id/attendance` - Get attendance records
- `POST /api/user/:id/attendance` - Record attendance

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  enrollmentNumber TEXT UNIQUE,
  department TEXT,
  phone TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Courses Table
```sql
CREATE TABLE courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER NOT NULL,
  courseName TEXT NOT NULL,
  courseCode TEXT NOT NULL,
  credits INTEGER,
  grade TEXT,
  semester INTEGER,
  FOREIGN KEY (userId) REFERENCES users(id)
)
```

### Attendance Table
```sql
CREATE TABLE attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER NOT NULL,
  date TEXT NOT NULL,
  status TEXT CHECK(status IN ('Present', 'Absent', 'Leave')),
  FOREIGN KEY (userId) REFERENCES users(id)
)
```

## Security Features

- Passwords are hashed using bcryptjs (10-round salt)
- User authentication is required for dashboard access
- Email and enrollment numbers are unique
- CORS enabled for API security

## Browser Compatibility

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, you can modify the PORT variable in `server.js`

### Database Issues
- Delete `database.db` file to reset the database
- Re-run the server to recreate the database

### Login Issues
- Ensure you've registered first
- Check that your email and password are correct
- Verify the server is running

## Future Enhancements

- Add email verification during registration
- Implement password reset functionality
- Add admin dashboard for managing all students
- Add grades and GPA calculation
- Export attendance and course reports
- Add notifications and announcements
- Implement student groups/sections
- Add file upload for documents

## Support

For issues or questions, please check the console for error messages and ensure:
1. Node.js is installed and running
2. Server is running on port 3000
3. Browser's localStorage is enabled
4. Network connection is stable

## License

This project is open-source and available for educational purposes.
