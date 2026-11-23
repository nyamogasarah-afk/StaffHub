const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // e.g. 2026-11-23
  clock_in: { type: String },
  clock_out: { type: String },
  status: { type: String, enum: ['Present', 'Late', 'Absent'], default: 'Present' },
  note: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);