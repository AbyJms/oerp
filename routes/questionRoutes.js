const express = require('express')
const router = express.Router()

const questionController = require('../controllers/questionController')

const {
    validateQuestion,
    validateExamID
} = require('../utils/validation')

// Create question
router.post(
    '/',
    validateQuestion,
    questionController.createQuestion
)

// Get questions by examination ID
router.get(
    '/exam/:examId',
    validateExamID,
    questionController.getQuestionsByExamID
)

module.exports = router