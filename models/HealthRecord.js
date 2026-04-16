const mongoose = require('mongoose');

const healthSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  systolic: { type: Number },
  diastolic: { type: Number },
  sugar: { type: Number },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HealthRecord', healthSchema);