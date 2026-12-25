const {
    validateStudent
} = require('./studentValidation')

const {
    validateExam
} = require('./examValidation')

const {
    validateQuestion,
    validateQuestionForExam,
    validateExamID
} = require('./questionValidation')

const {
    validateSubmission,
    validateSubmissionData
} = require('./submissionValidation')

module.exports = {
    validateStudent,
    validateExam,
    validateQuestion,
    validateQuestionForExam,
    validateExamID,
    validateSubmission,
    validateSubmissionData
}