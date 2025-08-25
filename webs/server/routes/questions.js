const express = require('express');
const { body, validationResult } = require('express-validator');
const Question = require('../models/Question');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/questions
// @desc    Get all active questions
// @access  Public
router.get('/', async (req, res) => {
  try {
    const questions = await Question.find({ isActive: true })
      .select('question answer category tags createdAt')
      .sort({ createdAt: -1 });
    
    res.json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/questions/:id
// @desc    Get question by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question || !question.isActive) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    res.json(question);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/questions
// @desc    Create a new question
// @access  Private
router.post('/', auth, [
  body('question').notEmpty().withMessage('Question is required'),
  body('answer').notEmpty().withMessage('Answer is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { question, answer, category, tags } = req.body;

    const newQuestion = new Question({
      question,
      answer,
      category: category || 'General',
      tags: tags || [],
      addedBy: req.admin.id
    });

    await newQuestion.save();
    res.status(201).json(newQuestion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/questions/:id
// @desc    Update a question
// @access  Private
router.put('/:id', auth, [
  body('question').notEmpty().withMessage('Question is required'),
  body('answer').notEmpty().withMessage('Answer is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { question, answer, category, tags } = req.body;

    const existingQuestion = await Question.findById(req.params.id);
    
    if (!existingQuestion) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if admin owns this question
    if (existingQuestion.addedBy.toString() !== req.admin.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    existingQuestion.question = question;
    existingQuestion.answer = answer;
    existingQuestion.category = category || 'General';
    existingQuestion.tags = tags || [];

    await existingQuestion.save();
    res.json(existingQuestion);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/questions/:id
// @desc    Delete a question
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if admin owns this question
    if (question.addedBy.toString() !== req.admin.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await question.remove();
    res.json({ message: 'Question removed' });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
