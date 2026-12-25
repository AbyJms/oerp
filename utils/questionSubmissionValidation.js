
const path = require('path')

const { readData } = require('./fileHandler')

const examsFile = path.join(__dirname, '../data/exams.json')
const questionsFile = path.join(__dirname, '../data/questions.json')
const studentsFile = path.join(__dirname, '../data/students.json')
const submissionsFile = path.join(__dirname, '../data/submissions.json')

function validateQuestion(req, res, next) {
    const { examId, questionText, options, correctAnswer, marks } = req.body || {}

    // Required field validation
    if (!examId || !questionText || !options ||
        !correctAnswer || marks === undefined) {

        return res.status(400).json({
            msg: 'All required fields must be provided'
        })
    }

    // Question text validation
    if (typeof questionText !== 'string' || questionText.trim() === '') {
        return res.status(400).json({
            msg: 'Question text must be a non-empty string'
        })
    }

    // Exam existence validation
    const exams = readData(examsFile)

    const exam = exams.find((exam) => {
        return exam.id === examId
    })

    if (!exam) {
        return res.status(404).json({
            msg: 'Exam not found'
        })
    }

    // Options array validation
    if (!Array.isArray(options) || options.length < 2) {
        return res.status(400).json({
            msg: 'At least two options must be provided'
        })
    }

    // Individual option validation
    const validOptions = options.every((option) => {
        return typeof option === 'string' && option.trim() !== ''
    })

    if (!validOptions) {
        return res.status(400).json({
            msg: 'All options must be non-empty strings'
        })
    }

    // Duplicate options validation
    const uniqueOptions = new Set(options)

    if (uniqueOptions.size !== options.length) {
        return res.status(400).json({
            msg: 'Duplicate options are not allowed'
        })
    }

    // Correct answer validation
    if (!options.includes(correctAnswer)) {
        return res.status(400).json({
            msg: 'Correct answer must be one of the given options'
        })
    }

    // Positive marks validation
    if (typeof marks !== 'number' || !Number.isFinite(marks) || marks <= 0) {
        return res.status(400).json({
            msg: 'Marks must be a positive number'
        })
    }

    // Retrieve existing questions
    const questions = readData(questionsFile)

    const examQuestions = questions.filter((question) => {
        return question.examId === examId
    })

    // Calculate total existing question marks
    const totalMarks = examQuestions.reduce((sum, question) => {
        return sum + question.marks
    }, 0)

    // Total examination marks validation
    if (totalMarks + marks > exam.mark) {
        return res.status(400).json({
            msg: 'Total question marks exceed exam marks'
        })
    }

    next()
}

// GET request examination ID validation
function validateExamID(req, res, next) {
    const exams = readData(examsFile)

    const exam = exams.find((exam) => {
        return exam.id === req.params.examId
    })

    if (!exam) {
        return res.status(404).json({
            msg: 'Exam not found'
        })
    }

    next()
}



function validateSubmission(req, res, next) {
    const { studentId, examId, answers } = req.body || {}

    // Required field validation
    if (!studentId || !examId || !answers) {
        return res.status(400).json({
            msg: 'All required fields must be provided'
        })
    }

    // Student existence validation
    const students = readData(studentsFile)

    const student = students.find((student) => {
        return student.id === studentId
    })

    if (!student) {
        return res.status(404).json({
            msg: 'Student not found'
        })
    }

    // Exam existence validation
    const exams = readData(examsFile)

    const exam = exams.find((exam) => {
        return exam.id === examId
    })

    if (!exam) {
        return res.status(404).json({
            msg: 'Exam not found'
        })
    }

    // Answers array validation
    if (!Array.isArray(answers) || answers.length === 0) {
        return res.status(400).json({
            msg: 'Answers must be a non-empty array'
        })
    }

    // Individual answer structure validation
    const validAnswers = answers.every((answer) => {
        return answer !== null &&
               typeof answer === 'object' &&
               typeof answer.questionId === 'string' &&
               answer.questionId.trim() !== '' &&
               typeof answer.selectedAnswer === 'string' &&
               answer.selectedAnswer.trim() !== ''
    })

    if (!validAnswers) {
        return res.status(400).json({
            msg: 'Each answer must contain a valid questionId and selectedAnswer'
        })
    }

    next()
}


module.exports = {
    validateQuestion,
    validateExamID,
    validateSubmission
}