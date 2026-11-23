 const express = require('express');
const Attendance = require('../models/Attendance');
const router = express.Router();

function isLoggedIn(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/login');
}
router.use(isLoggedIn);

function todayStr() { return new Date().toISOString().slice(0, 10); }
function nowTime() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }

// ATTENDANCE PAGE
router.get('/', async (req, res) => {
  const today = todayStr();
  const todays = await Attendance.find({ date: today }).populate('user_id').sort({ createdAt: -1 });
  const myToday = await Attendance.findOne({ user_id: req.session.user._id, date: today });
  const history = await Attendance.find().populate('user_id').sort({ date: -1 }).limit(50);
  res.render('attendance', { user: req.session.user, todays, myToday, history, today });
});

// CLOCK IN
router.post('/clock-in', async (req, res) => {
  const today = todayStr();
  let rec = await Attendance.findOne({ user_id: req.session.user._id, date: today });
  if (!rec) {
    const hour = new Date().getHours();
    await Attendance.create({
      user_id: req.session.user._id,
      date: today,
      clock_in: nowTime(),
      status: hour >= 9 ? 'Late' : 'Present'
    });
  }
  res.redirect('/attendance');
});

// CLOCK OUT
router.post('/clock-out', async (req, res) => {
  const today = todayStr();
  await Attendance.findOneAndUpdate(
    { user_id: req.session.user._id, date: today },
    { clock_out: nowTime() }
  );
  res.redirect('/attendance');
});

module.exports = router;