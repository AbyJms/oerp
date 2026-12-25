
const path = require('path')

const {
    readDataAsync,
    writeDataAsync,
    withWriteLock
} = require('../utils/fileHandler')

const questionsFile = path.join(__dirname, '../data/questions.json')

const {
    validateQuestionForExam
} = require('../utils/validation')

// Generate unique question ID
function generateQuestionID(questions) {
    let maxID = 0

    questions.forEach((question) => {
        const number = Number(
            question.questionId.replace('Q', '')
        )

        if (number > maxID) {
            maxID = number
        }
    })

    return 'Q' + (maxID + 1)
}

// Return question without revealing correct answer
function hideCorrectAnswer(question) {
    return {
        questionId: question.questionId,
        examId: question.examId,
        questionText: question.questionText,
        options: question.options,
        marks: question.marks
    }
}

// Create a new question
async function createQuestion(req, res) {
    try {
        return await withWriteLock(async () => {
            const {
                examId,
                questionText,
                options,
                correctAnswer,
                marks
            } = req.body

            const validation = await validateQuestionForExam(
                examId, marks
            )

            if (validation.statusCode) {
                return res.status(validation.statusCode).json({
                    message: validation.message
                })
            }

            const questions = validation.questions

            const newQuestion = {
                questionId: generateQuestionID(questions),
                examId: examId,
                questionText: questionText,
                options: options,
                correctAnswer: correctAnswer,
                marks: marks
            }

            questions.push(newQuestion)

            await writeDataAsync(questionsFile, questions)

            return res.status(201).json({
                message: 'Question created successfully',
                question: hideCorrectAnswer(newQuestion)
            })
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            message: 'Error creating question'
        })
    }
}

// Retrieve questions by examination ID
async function getQuestionsByExamID(req, res) {
    try {
        const questions = await readDataAsync(questionsFile)

        const examQuestions = questions.filter((question) => {
            return question.examId === req.params.examId
        })

        const studentQuestions = examQuestions.map(
            hideCorrectAnswer
        )

        res.status(200).json(studentQuestions)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Error retrieving questions'
        })
    }
}

module.exports = {
    createQuestion,
    getQuestionsByExamID
}
