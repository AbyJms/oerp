const express = require('express')
const router = express.Router()

const questionController = require('../controllers/questionController')

router.post('/', questionController.createQuestion)
router.get('/exam/:examId', questionController.getQuestionsByExamID)

module.exports = router