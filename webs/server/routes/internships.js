const express = require('express');
const { body, validationResult } = require('express-validator');
const Internship = require('../models/Internship');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/internships
// @desc    Get all active internships
// @access  Public
router.get('/', async (req, res) => {
  try {
    const internships = await Internship.find({ isActive: true })
      .select('title shortDescription tags location duration stipend createdAt')
      .sort({ createdAt: -1 });
    
    res.json(internships);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/internships/:id
// @desc    Get internship by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    
    if (!internship || !internship.isActive) {
      return res.status(404).json({ message: 'Internship not found' });
    }
    
    res.json(internship);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Internship not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/internships
// @desc    Create a new internship
// @access  Private
router.post('/', auth, [
  body('title').notEmpty().withMessage('Title is required'),
  body('shortDescription').notEmpty().withMessage('Short description is required'),
  body('fullDescription').notEmpty().withMessage('Full description is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('duration').notEmpty().withMessage('Duration is required'),
  body('applyLink').isURL().withMessage('Valid apply link is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, shortDescription, fullDescription, tags, location, duration, stipend, applyLink } = req.body;

    const internship = new Internship({
      title,
      shortDescription,
      fullDescription,
      tags: tags || [],
      location,
      duration,
      stipend,
      applyLink,
      postedBy: req.admin.id
    });

    await internship.save();
    res.status(201).json(internship);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/internships/:id
// @desc    Update an internship
// @access  Private
router.put('/:id', auth, [
  body('title').notEmpty().withMessage('Title is required'),
  body('shortDescription').notEmpty().withMessage('Short description is required'),
  body('fullDescription').notEmpty().withMessage('Full description is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('duration').notEmpty().withMessage('Duration is required'),
  body('applyLink').isURL().withMessage('Valid apply link is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, shortDescription, fullDescription, tags, location, duration, stipend, applyLink } = req.body;

    const internship = await Internship.findById(req.params.id);
    
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    // Check if admin owns this internship
    if (internship.postedBy.toString() !== req.admin.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    internship.title = title;
    internship.shortDescription = shortDescription;
    internship.fullDescription = fullDescription;
    internship.tags = tags || [];
    internship.location = location;
    internship.duration = duration;
    internship.stipend = stipend;
    internship.applyLink = applyLink;

    await internship.save();
    res.json(internship);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Internship not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/internships/:id
// @desc    Delete an internship
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    // Check if admin owns this internship
    if (internship.postedBy.toString() !== req.admin.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await internship.remove();
    res.json({ message: 'Internship removed' });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Internship not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
