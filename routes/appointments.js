const express = require('express');
const auth = require('../middleware/auth');
const Appointment = require('../models/Appointment');

const router = express.Router();

// Add appointment
router.post('/', auth, async (req, res) => {
  const { title, date, time, notes } = req.body;
  try {
    if (!title || !date || !time) {
      return res.status(400).json({ message: 'Title, date, and time are required' });
    }

    const appointment = new Appointment({
      user: req.user.id,
      title,
      date,
      time,
      notes
    });
    await appointment.save();
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get appointments
router.get('/', auth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.user.id }).sort({ date: 1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update appointment
router.put('/:id', auth, async (req, res) => {
  const { title, date, time, notes, status } = req.body;
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment || appointment.user.toString() !== req.user.id) return res.status(404).json({ message: 'Not found' });
    appointment.title = title || appointment.title;
    appointment.date = date || appointment.date;
    appointment.time = time || appointment.time;
    appointment.notes = notes || appointment.notes;
    appointment.status = status || appointment.status;
    await appointment.save();
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete appointment
router.delete('/:id', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment || appointment.user.toString() !== req.user.id) return res.status(404).json({ message: 'Not found' });
    await appointment.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
