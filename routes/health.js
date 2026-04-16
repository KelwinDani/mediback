const express = require('express');
const auth = require('../middleware/auth');
const HealthRecord = require('../models/HealthRecord');

const router = express.Router();

// Add record
router.post('/', auth, async (req, res) => {
  const { systolic, diastolic, sugar } = req.body;
  try {
    if (!systolic && !diastolic && !sugar) {
      return res.status(400).json({ message: 'At least one health metric is required' });
    }

    const record = new HealthRecord({
      user: req.user.id,
      systolic,
      diastolic,
      sugar
    });
    await record.save();
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get records
router.get('/', auth, async (req, res) => {
  try {
    const records = await HealthRecord.find({ user: req.user.id }).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
