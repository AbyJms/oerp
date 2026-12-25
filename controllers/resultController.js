
const path = require('path')

const {
    readDataAsync,
    withWriteLock
} = require('../utils/fileHandler')

const {
    calculateResult
} = require('../utils/resultCalculator')

const studentsFile = path.join(__dirname, '../data/students.json')
const examsFile = path.join(__dirname, '../data/exams.json')
const resultsFile = path.join(__dirname, '../data/results.json')

// Generate unique result ID
function generateResultID(results) {
    let maxID = 0

    results.forEach((result) => {
        const number = Number(
            result.resultId.replace('RES', '')
        )

        if (number > maxID) {
            maxID = number
        }
    })

    return 'RES' + (maxID + 1)
}

// Prepare result from final submission
function generateResultFromSubmission(
    submission, questions, exam, results
) {
    if (
        submission.status !== 'submitted' ||
        submission.examId !== exam.examId
    ) {
        throw new Error('Invalid final submission')
    }

    const evaluation = calculateResult(
        submission,
        questions,
        exam
    )

    return {
        resultId: generateResultID(results),
        submissionId: submission.submissionId,
        studentId: submission.studentId,
        examId: submission.examId,
        marksObtained: evaluation.marksObtained,
        totalMarks: evaluation.totalMarks,
        percentage: evaluation.percentage,
        grade: evaluation.grade,
        status: evaluation.status,
        generatedAt: new Date().toISOString()
    }
}

// Get all results
async function getAllResults(req, res) {
    try {
        const results = await withWriteLock(
            () => readDataAsync(resultsFile)
        )

        res.status(200).json({
            success: true,
            count: results.length,
            results
        })

    } catch (error) {
        console.error(error)

        res.status(500).json({
            success: false,
            message: 'Error retrieving results'
        })
    }
}

// Get results by student ID
async function getResultsByStudent(req, res) {
    try {
        const studentId = req.params.studentId

        const students = await readDataAsync(studentsFile)

        const student = students.find(
            (student) => student.studentId === studentId
        )

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            })
        }

        const results = await withWriteLock(
            () => readDataAsync(resultsFile)
        )

        const studentResults = results.filter(
            (result) => result.studentId === studentId
        )

        res.status(200).json({
            success: true,
            studentId,
            count: studentResults.length,
            results: studentResults
        })

    } catch (error) {
        console.error(error)

        res.status(500).json({
            success: false,
            message: 'Error retrieving student results'
        })
    }
}

// Get results by examination ID
async function getResultsByExam(req, res) {
    try {
        const examId = req.params.examId

        const exams = await readDataAsync(examsFile)

        const exam = exams.find(
            (exam) => exam.examId === examId
        )

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            })
        }

        const results = await withWriteLock(
            () => readDataAsync(resultsFile)
        )

        const examResults = results.filter(
            (result) => result.examId === examId
        )

        res.status(200).json({
            success: true,
            examId,
            count: examResults.length,
            results: examResults
        })

    } catch (error) {
        console.error(error)

        res.status(500).json({
            success: false,
            message: 'Error retrieving examination results'
        })
    }
}

module.exports = {
    generateResultFromSubmission,
    getAllResults,
    getResultsByStudent,
    getResultsByExam
}
