const express = require('express')
const router = express.Router()

const examController = require('../controllers/examController')

const { validateExam } = require('../utils/validation')

// Create examination
router.post('/', validateExam, examController.createExam)

// Get all examinations
router.get('/', examController.getExams)

// Get examination by ID
router.get('/:id', examController.getExamByID)

module.exports = router