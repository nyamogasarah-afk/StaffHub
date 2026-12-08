const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();



app.use(session({
  secret: 'staffhub-secret',
  resave: false,
  saveUninitialized: false
}));



// Middleware - to read form data and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// EJS Setup - tells Express where HTML files are
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// DB Connection - MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected - StaffHub'))
  .catch(err => console.log('DB Error:', err));

// Routes
const authRoutes = require('./routes/auth');
app.use('/', authRoutes);

const staffRoutes = require('./routes/staff');
app.use('/staff', staffRoutes);

const leaveRoutes = require('./routes/leave');
app.use('/leave', leaveRoutes);

const attendanceRoutes = require('./routes/attendance')
app.use('/attendance', attendanceRoutes);

 const payrollRoutes = require('./routes/payroll');
app.use('/payroll', payrollRoutes);


// Home redirects to login
app.get('/', (req, res) => res.redirect('/login'));

// Show signup page
app.get('/signup', (req, res) => {
  res.render('signup');
});

// Handle signup form
app.post('/signup', async (req, res) => {
  const { full_name, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  await User.create({ full_name, email, password: hashed, role: 'Employee', status: 'Active' });
  res.redirect('/login');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));