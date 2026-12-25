
const path = require('path')

const { readDataAsync } = require('./fileHandler')

const studentsFile = path.join(__dirname, '../data/students.json')
const examsFile = path.join(__dirname, '../data/exams.json')
const questionsFile = path.join(__dirname, '../data/questions.json')
const submissionsFile = path.join(__dirname, '../data/submissions.json')

// Validate incoming submission request
function validateSubmission(req, res, next) {
    const { studentId, examId, answers } = req.body || {}

    // Required fields
    if (
        typeof studentId !== 'string' || studentId.trim() === '' ||
        typeof examId !== 'string' || examId.trim() === ''
    ) {
        return res.status(400).json({
            message: 'Student ID and exam ID are required'
        })
    }

    // Validate answers array
    if (!Array.isArray(answers) || answers.length === 0) {
        return res.status(400).json({
            message: 'Answers must be a non-empty array'
        })
    }

    // Validate individual answer structure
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
            message: 'Each answer must contain a valid questionId and selectedAnswer'
        })
    }

    // Normalize answers
    const cleanedAnswers = answers.map((answer) => {
        return {
            questionId: answer.questionId.trim(),
            selectedAnswer: answer.selectedAnswer.trim()
        }
    })

    // Prevent duplicate question answers
    const questionIDs = cleanedAnswers.map(
        (answer) => answer.questionId
    )

    if (new Set(questionIDs).size !== questionIDs.length) {
        return res.status(400).json({
            message: 'Duplicate question answers are not allowed'
        })
    }

    req.body.studentId = studentId.trim()
    req.body.examId = examId.trim()
    req.body.answers = cleanedAnswers

    next()
}

// Validate submission against stored data
async function validateSubmissionData(studentId, examId, answers) {

    // Read files asynchronously
    const [students, exams, questions, submissions] =
        await Promise.all([
            readDataAsync(studentsFile),
            readDataAsync(examsFile),
            readDataAsync(questionsFile),
            readDataAsync(submissionsFile)
        ])

    // Check student existence
    const student = students.find(
        (student) => student.studentId === studentId
    )

    if (!student) {
        return {
            statusCode: 404,
            message: 'Student not found'
        }
    }

    // Check examination existence
    const exam = exams.find(
        (exam) => exam.examId === examId
    )

    if (!exam) {
        return {
            statusCode: 404,
            message: 'Exam not found'
        }
    }

    // Prevent duplicate final submissions
    const existingSubmission = submissions.find(
        (submission) =>
            submission.studentId === studentId &&
            submission.examId === examId
    )

    if (existingSubmission) {
        return {
            statusCode: 409,
            message: 'Student has already submitted this examination'
        }
    }

    // Retrieve questions belonging to the exam
    const examQuestions = questions.filter(
        (question) => question.examId === examId
    )

    if (examQuestions.length === 0) {
        return {
            statusCode: 400,
            message: 'No questions available for this examination'
        }
    }

    // Validate every submitted answer
    for (const answer of answers) {

        const question = questions.find(
            (question) =>
                question.questionId === answer.questionId
        )

        // Check question existence
        if (!question) {
            return {
                statusCode: 404,
                message: `Question ${answer.questionId} not found`
            }
        }

        // Check question-exam relationship
        if (question.examId !== examId) {
            return {
                statusCode: 400,
                message: `Question ${answer.questionId} does not belong to this examination`
            }
        }

        // Validate selected option
        if (!question.options.includes(answer.selectedAnswer)) {
            return {
                statusCode: 400,
                message: `Invalid answer option for ${answer.questionId}`
            }
        }
    }

    // Reject incomplete submissions
    if (answers.length !== examQuestions.length) {
        return {
            statusCode: 400,
            message: 'All examination questions must be answered'
        }
    }

    // Return data required for further processing
    return {
        student,
        exam,
        questions: examQuestions,
        submissions
    }
}

module.exports = {
    validateSubmission,
    validateSubmissionData
}
