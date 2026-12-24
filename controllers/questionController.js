
const path = require('path')

const { readData, writeData } = require('../utils/fileHandler')

const questionsFile = path.join(__dirname, '../data/questions.json')

function createQuestion(req, res) {
    const questions = readData(questionsFile)

    const newQuestion = {
        id: 'Q' + (questions.length + 1),
        examId: req.body.examId,
        questionText: req.body.questionText,
        options: req.body.options,
        correctAnswer: req.body.correctAnswer,
        marks: req.body.marks
    }

    questions.push(newQuestion)
    writeData(questionsFile, questions)

    res.status(201).json({
        msg: 'Question created successfully',
        question: newQuestion
    })
}

function getQuestionsByExamID(req, res) {
    const questions = readData(questionsFile)

    const examQuestions = questions.filter((question) => {
        return question.examId === req.params.examId
    })

    const studentQuestions = examQuestions.map((question) => {
        return {
            id: question.id,
            examId: question.examId,
            questionText: question.questionText,
            options: question.options,
            marks: question.marks
        }
    })

    res.status(200).json(studentQuestions)
}

module.exports = {
    createQuestion,
    getQuestionsByExamID
}
