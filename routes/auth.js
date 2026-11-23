const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Employee = require('../models/Employee');

const router = express.Router();

// Check if logged in
function isLoggedIn(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  res.redirect('/login');
}


// SHOW LOGIN PAGE
router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

// HANDLE LOGIN
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.render('login', { error: 'User not found' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.render('login', { error: 'Wrong password' });

  // Create token - we will use it later for protection
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
  
  // For now, just go to dashboard
  // res.redirect('/dashboard');
  req.session.user = { _id: user._id, full_name: user.full_name, role: user.role, email: user.email };
  res.redirect('/dashboard');
  
});


// SHOW DASHBOARD
router.get('/dashboard', isLoggedIn, async (req, res) => {
  try {
    const allStaff = await User.find();
    res.render('dashboard', { 
      user: req.session.user || { full_name: 'Sarah Nyamoga', role: 'admin' },
      staff: allStaff,
      totalStaff: allStaff.length,
      onLeave: 0,
      newHires: allStaff.length
    });
  } catch (err) {
    console.log(err);
    res.render('dashboard', { 
      user: { full_name: 'Sarah Nyamoga', role: 'admin' },
      staff: [], totalStaff: 0, onLeave: 0, newHires: 0 
    });
  }
});

// SHOW REGISTER PAGE
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

// HANDLE REGISTER
router.post('/register', async (req, res) => {
  const { full_name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.render('register', { error: 'Email already exists' });

  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ full_name, email, password: hashed });
  await user.save();
  res.redirect('/login');
});
// LOGOUT
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
