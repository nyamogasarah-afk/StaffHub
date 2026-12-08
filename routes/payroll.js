const express = require('express');
const router = express.Router();
const User = require('../models/User');

function calculatePAYE(gross) {
  if (gross <= 235000) return 0;
  if (gross <= 335000) return (gross - 235000) * 0.10;
  if (gross <= 410000) return 10000 + (gross - 335000) * 0.20;
  if (gross <= 10000000) return 25000 + (gross - 410000) * 0.30;
  return 25000 + (10000000 - 410000) * 0.30 + (gross - 10000000) * 0.40;
}

router.get('/', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  const allowed = ['admin', 'payroll_officer', 'hr_manager'];
  if (!allowed.includes(req.session.user.role)) {
    return res.redirect('/dashboard');
  }
  try {
    const staffList = await User.find().sort({ createdAt: -1 });
    const payroll = staffList.map(s => {
      const gross = s.salary || 0;
      const nssf = Math.round(gross * 0.05);
      const paye = Math.round(calculatePAYE(gross));
      const net = gross - nssf - paye;
      return { ...s._doc, gross, nssf, paye, net };
    });
    const totals = payroll.reduce((t, p) => ({
      gross: t.gross + p.gross,
      nssf: t.nssf + p.nssf,
      paye: t.paye + p.paye,
      net: t.net + p.net
    }), { gross: 0, nssf: 0, paye: 0, net: 0 });

    res.render('payroll', { payroll, totals, user: req.session.user });
  } catch (err) {
    console.log('PAYROLL ERROR:', err.message);
    res.redirect('/dashboard');
  }
});

module.exports = router;