const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const Material = require('../models/Material');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// @route   GET /api/materials
// @desc    Get all active materials
// @access  Public
router.get('/', async (req, res) => {
  try {
    const materials = await Material.find({ isActive: true })
      .select('title shortDescription fileName fileSize createdAt')
      .sort({ createdAt: -1 });
    
    res.json(materials);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/materials/:id
// @desc    Get material by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    
    if (!material || !material.isActive) {
      return res.status(404).json({ message: 'Material not found' });
    }
    
    res.json(material);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/materials
// @desc    Upload a new material
// @access  Private
router.post('/', auth, upload.single('pdf'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('shortDescription').notEmpty().withMessage('Short description is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'PDF file is required' });
    }

    const { title, shortDescription } = req.body;

    const material = new Material({
      title,
      shortDescription,
      fileName: req.file.originalname,
      filePath: req.file.filename,
      fileSize: req.file.size,
      uploadedBy: req.admin.id
    });

    await material.save();
    res.status(201).json(material);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/materials/:id
// @desc    Update a material
// @access  Private
router.put('/:id', auth, [
  body('title').notEmpty().withMessage('Title is required'),
  body('shortDescription').notEmpty().withMessage('Short description is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, shortDescription } = req.body;

    const material = await Material.findById(req.params.id);
    
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    // Check if admin owns this material
    if (material.uploadedBy.toString() !== req.admin.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    material.title = title;
    material.shortDescription = shortDescription;

    await material.save();
    res.json(material);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/materials/:id
// @desc    Delete a material
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    // Check if admin owns this material
    if (material.uploadedBy.toString() !== req.admin.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Delete file from storage
    const filePath = path.join(__dirname, '../uploads', material.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await material.remove();
    res.json({ message: 'Material removed' });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/materials/:id/download
// @desc    Download a material
// @access  Public
router.get('/:id/download', async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    
    if (!material || !material.isActive) {
      return res.status(404).json({ message: 'Material not found' });
    }

    const filePath = path.join(__dirname, '../uploads', material.filePath);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.download(filePath, material.fileName);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
