const express = require('express');
const { body, validationResult } = require('express-validator');
const Job = require('../models/Job');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/jobs
// @desc    Get all active jobs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true })
      .select('title shortDescription tags location createdAt')
      .sort({ createdAt: -1 });
    
    res.json(jobs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get job by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job || !job.isActive) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    res.json(job);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/jobs
// @desc    Create a new job
// @access  Private
router.post('/', auth, [
  body('title').notEmpty().withMessage('Title is required'),
  body('shortDescription').notEmpty().withMessage('Short description is required'),
  body('fullDescription').notEmpty().withMessage('Full description is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('applyLink').isURL().withMessage('Valid apply link is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, shortDescription, fullDescription, tags, location, applyLink } = req.body;

    const job = new Job({
      title,
      shortDescription,
      fullDescription,
      tags: tags || [],
      location,
      applyLink,
      postedBy: req.admin.id
    });

    await job.save();
    res.status(201).json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update a job
// @access  Private
router.put('/:id', auth, [
  body('title').notEmpty().withMessage('Title is required'),
  body('shortDescription').notEmpty().withMessage('Short description is required'),
  body('fullDescription').notEmpty().withMessage('Full description is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('applyLink').isURL().withMessage('Valid apply link is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, shortDescription, fullDescription, tags, location, applyLink } = req.body;

    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if admin owns this job
    if (job.postedBy.toString() !== req.admin.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    job.title = title;
    job.shortDescription = shortDescription;
    job.fullDescription = fullDescription;
    job.tags = tags || [];
    job.location = location;
    job.applyLink = applyLink;

    await job.save();
    res.json(job);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete a job
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if admin owns this job
    if (job.postedBy.toString() !== req.admin.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await job.remove();
    res.json({ message: 'Job removed' });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
