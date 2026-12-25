
const path = require('path')

const { readDataAsync } = require('./fileHandler')

const examsFile = path.join(__dirname, '../data/exams.json')
const questionsFile = path.join(__dirname, '../data/questions.json')

// Validate question request
function validateQuestion(req, res, next) {
    const {
        examId,
        questionText,
        options,
        correctAnswer,
        marks
    } = req.body || {}

    // Required fields and data types
    if (
        typeof examId !== 'string' || examId.trim() === '' ||
        typeof questionText !== 'string' || questionText.trim() === '' ||
        typeof correctAnswer !== 'string' || correctAnswer.trim() === ''
    ) {
        return res.status(400).json({
            message: 'Exam ID, question text and correct answer are required'
        })
    }

    // Validate options array
    if (!Array.isArray(options) || options.length < 2) {
        return res.status(400).json({
            message: 'At least two options must be provided'
        })
    }

    // Validate individual options
    const validOptions = options.every((option) => {
        return typeof option === 'string' && option.trim() !== ''
    })

    if (!validOptions) {
        return res.status(400).json({
            message: 'All options must be non-empty strings'
        })
    }

    const cleanedOptions = options.map((option) => option.trim())

    // Check duplicate options
    const uniqueOptions = new Set(
        cleanedOptions.map((option) => option.toLowerCase())
    )

    if (uniqueOptions.size !== cleanedOptions.length) {
        return res.status(400).json({
            message: 'Duplicate options are not allowed'
        })
    }

    // Validate correct answer
    if (!cleanedOptions.includes(correctAnswer.trim())) {
        return res.status(400).json({
            message: 'Correct answer must be one of the given options'
        })
    }

    // Validate marks
    if (!Number.isFinite(marks) || marks <= 0) {
        return res.status(400).json({
            message: 'Marks must be a positive number'
        })
    }

    // Normalize request values
    req.body.examId = examId.trim()
    req.body.questionText = questionText.trim()
    req.body.options = cleanedOptions
    req.body.correctAnswer = correctAnswer.trim()

    next()
}

// Validate examination and total marks
async function validateQuestionForExam(examId, marks) {
    const exams = await readDataAsync(examsFile)

    const exam = exams.find((exam) => exam.examId === examId)

    if (!exam) {
        return {
            statusCode: 404,
            message: 'Exam not found'
        }
    }

    const questions = await readDataAsync(questionsFile)

    const examQuestions = questions.filter(
        (question) => question.examId === examId
    )

    if (
        !Number.isFinite(exam.totalMarks) ||
        exam.totalMarks <= 0 ||
        examQuestions.some(q => !Number.isFinite(q.marks) || q.marks <= 0)
    ) {
        throw new Error('Invalid stored examination or question marks')
    }

    const totalMarks = examQuestions.reduce((sum, question) => {
        return sum + question.marks
    }, 0)

    const combinedMarks = totalMarks + marks
    const tolerance = Number.EPSILON * Math.max(1, exam.totalMarks, combinedMarks)

    if (combinedMarks - exam.totalMarks > tolerance) {
        return {
            statusCode: 400,
            message: 'Total question marks exceed exam marks'
        }
    }

    return { questions }
}

// Validate exam ID for GET request
async function validateExamID(req, res, next) {
    try {
        const exams = await readDataAsync(examsFile)

        const exam = exams.find(
            (exam) => exam.examId === req.params.examId
        )

        if (!exam) {
            return res.status(404).json({
                message: 'Exam not found'
            })
        }

        next()

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Error validating examination'
        })
    }
}

module.exports = {
    validateQuestion,
    validateQuestionForExam,
    validateExamID
}
