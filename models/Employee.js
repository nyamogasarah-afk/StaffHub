const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  employee_code: { type: String, unique: true },
  department: String,
  job_title: String,
  manager_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date_joined: Date,
  status: { type: String, enum: ['active','on_leave','exited'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);