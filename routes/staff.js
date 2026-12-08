const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const router = express.Router();

// Protect all staff routes - must be logged in
function isLoggedIn(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/login');
}
router.use(isLoggedIn);

// STAFF LIST PAGE
router.get('/', async (req, res) => {
  const staffList = await User.find().sort({ createdAt: -1 });
  res.render('staff', { user: req.session.user, staffList });
});


// ADD - Show form
router.get('/add', (req, res) => {
  res.render('add-staff', { user: req.session.user });
});

// ADD - Save
router.post('/add', async (req, res) => {
  try {
    const { full_name, email, role, status, salary } = req.body;
    const hashed = await bcrypt.hash('123456', 10);
    await User.create({ full_name, email, password: hashed, role, status, salary });
    res.redirect('/dashboard');
  } catch (err) {
    console.log('ADD STAFF ERROR:', err.message);
    res.send('Error: Email already exists or missing fields. <a href="/staff/add">Go back</a>');
  }
});

// EDIT - Show form
router.get('/edit/:id', async (req, res) => {
  const staff = await User.findById(req.params.id);
  res.render('edit-staff', { user: req.session.user, staff });
});

// EDIT - Save
router.post('/edit/:id', async (req, res) => {
  const { full_name, email, role, status, salary } = req.body;
  await User.findByIdAndUpdate(req.params.id, { full_name, email, role, status, salary});
  res.redirect('/dashboard');
});

// DELETE
router.get('/delete/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.redirect('/dashboard');
});
router.post('/delete/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.redirect('/staff');
  } catch (err) {
    console.log('DELETE ERROR:', err.message);
    res.redirect('/staff');
  }
});

module.exports = router;