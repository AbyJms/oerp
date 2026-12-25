
const path = require('path')

const {
    readDataAsync,
    writeDataAsync,
    withWriteLock
} = require('../utils/fileHandler')

const eventHandler = require('../utils/eventHandler')

const examsFile = path.join(__dirname, '../data/exams.json')

// Generate unique examination ID
function generateExamID(exams) {
    let maxID = 0

    exams.forEach((exam) => {
        const number = Number(exam.examId.replace('EX', ''))

        if (number > maxID) {
            maxID = number
        }
    })

    return 'EX' + (maxID + 1)
}

// Create examination
async function createExam(req, res) {
    try {
        return await withWriteLock(async () => {
            const exams = await readDataAsync(examsFile)

            const {
                title,
                desc,
                date,
                time,
                durationMinutes,
                totalMarks,
                status
            } = req.body

            const newExam = {
                examId: generateExamID(exams),
                title: title,
                desc: desc,
                date: date,
                time: time,
                durationMinutes: durationMinutes,
                totalMarks: totalMarks,
                status: status || 'scheduled'
            }

            exams.push(newExam)

            await writeDataAsync(examsFile, exams)

            // Emit event after successful storage
            eventHandler.emit('examCreated', newExam)

            return res.status(201).json({
                message: 'Exam created successfully',
                exam: newExam
            })
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            message: 'Error creating examination'
        })
    }
}

// Get all examinations
async function getExams(req, res) {
    try {
        const exams = await readDataAsync(examsFile)

        res.status(200).json(exams)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Error retrieving examinations'
        })
    }
}

// Get examination by ID
async function getExamByID(req, res) {
    try {
        const exams = await readDataAsync(examsFile)

        const exam = exams.find((exam) => {
            return exam.examId === req.params.id
        })

        if (!exam) {
            return res.status(404).json({
                message: 'Exam not found'
            })
        }

        res.status(200).json(exam)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Error retrieving examination'
        })
    }
}

module.exports = {
    createExam,
    getExams,
    getExamByID
}
