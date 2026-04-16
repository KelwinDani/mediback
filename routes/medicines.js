const express = require('express');
const auth = require('../middleware/auth');
const Medicine = require('../models/Medicine');

const router = express.Router();

// Add medicine
router.post('/', auth, async (req, res) => {
  const { name, dosage, time, frequency } = req.body;
  try {
    if (!name || !dosage || !time || !frequency) {
      return res.status(400).json({ message: 'All medicine fields are required' });
    }

    const medicine = new Medicine({
      user: req.user.id,
      name,
      dosage,
      time,
      frequency
    });
    await medicine.save();
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get medicines
router.get('/', auth, async (req, res) => {
  try {
    const medicines = await Medicine.find({ user: req.user.id });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete medicine
router.delete('/:id', auth, async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine || medicine.user.toString() !== req.user.id) return res.status(404).json({ message: 'Not found' });
    await medicine.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
