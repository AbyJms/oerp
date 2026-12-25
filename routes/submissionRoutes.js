const express = require('express')
const router = express.Router()

const submissionController = require('../controllers/submissionController')
const {
    validateSubmission
} = require('../utils/validation')

// Submit examination answers
router.post(
    '/',
    validateSubmission,
    submissionController.createSubmission
)

// Get submission by ID
router.get('/:id', submissionController.getSubmissionByID)

module.exports = router