const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['admin','hr_manager','recruiter','line_manager','payroll_officer','asset_officer','employee'],
    default: 'employee'
  },
  status: { type: String, enum: ['active','inactive'], default: 'active' },
salary: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);