const express = require('express');
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');
const MedicalReport = require('../models/MedicalReport');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.resolve(process.env.UPLOAD_PATH || 'uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error('Only PDF and image files are allowed'));
    }

    cb(null, true);
  }
});

// Upload report
router.post('/', auth, upload.single('file'), async (req, res) => {
  const { title, notes } = req.body;
  try {
    if (!title || !req.file) {
      return res.status(400).json({ message: 'Title and file are required' });
    }

    const report = new MedicalReport({
      user: req.user.id,
      title,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      notes
    });
    await report.save();
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reports
router.get('/', auth, async (req, res) => {
  try {
    const reports = await MedicalReport.find({ user: req.user.id });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete report
router.delete('/:id', auth, async (req, res) => {
  try {
    const report = await MedicalReport.findById(req.params.id);
    if (!report || report.user.toString() !== req.user.id) return res.status(404).json({ message: 'Not found' });
    if (report.filePath && fs.existsSync(report.filePath)) {
      fs.unlinkSync(report.filePath);
    }

    await report.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
