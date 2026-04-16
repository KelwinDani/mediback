const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  filePath: { type: String, required: true },
  fileType: { type: String },
  notes: { type: String },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MedicalReport', reportSchema);