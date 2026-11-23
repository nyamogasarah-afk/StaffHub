const express = require('express');
const Leave = require('../models/Leave');
const router = express.Router();

function isLoggedIn(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/login');
}
router.use(isLoggedIn);

// LIST ALL LEAVES
router.get('/', async (req, res) => {
  const leaves = await Leave.find().populate('user_id').sort({ createdAt: -1 });
  res.render('leave', { user: req.session.user, leaves });
});

// REQUEST FORM
router.get('/request', (req, res) => {
  res.render('request-leave', { user: req.session.user });
});

// SAVE REQUEST
router.post('/request', async (req, res) => {
  await Leave.create({
    user_id: req.session.user._id,
    type: req.body.type,
    start_date: req.body.start_date,
    end_date: req.body.end_date,
    reason: req.body.reason
  });
  res.redirect('/leave');
});

// APPROVE / REJECT
router.get('/approve/:id', async (req, res) => {
  await Leave.findByIdAndUpdate(req.params.id, { status: 'approved' });
  res.redirect('/leave');
});
router.get('/reject/:id', async (req, res) => {
  await Leave.findByIdAndUpdate(req.params.id, { status: 'rejected' });
  res.redirect('/leave');
});

module.exports = router;