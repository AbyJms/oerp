
const path = require('path')

const {
    readDataAsync,
    writeDataAsync,
    withWriteLock
} = require('../utils/fileHandler')

const {
    generateResultFromSubmission
} = require('./resultController')

const eventHandler = require('../utils/eventHandler')

const submissionsFile = path.join(
    __dirname, '../data/submissions.json'
)

const resultsFile = path.join(
    __dirname, '../data/results.json'
)

const {
    validateSubmissionData
} = require('../utils/validation')

// Generate unique submission ID
function generateSubmissionID(submissions) {
    let maxID = 0

    submissions.forEach((submission) => {
        const number = Number(
            submission.submissionId.replace('SUB', '')
        )

        if (number > maxID) {
            maxID = number
        }
    })

    return 'SUB' + (maxID + 1)
}

// Create submission and automatically generate result
async function createSubmission(req, res) {
    try {
        return await withWriteLock(async () => {

            const { studentId, examId, answers } = req.body

            // Validate stored data
            const validation = await validateSubmissionData(
                studentId,
                examId,
                answers
            )

            if (validation.statusCode) {
                return res.status(validation.statusCode).json({
                    message: validation.message
                })
            }

            const { exam, questions, submissions } = validation

            const results = await readDataAsync(resultsFile)

            // Prevent duplicate results
            const existingResult = results.find(
                (result) =>
                    result.studentId === studentId &&
                    result.examId === examId
            )

            if (existingResult) {
                return res.status(409).json({
                    message: 'Result already exists for this examination'
                })
            }

            // Create submission
            const newSubmission = {
                submissionId: generateSubmissionID(submissions),
                studentId: studentId,
                examId: examId,
                answers: answers,
                submittedAt: new Date().toISOString(),
                status: 'submitted'
            }

            // Calculate result before modifying storage
            const newResult = generateResultFromSubmission(
                newSubmission,
                questions,
                exam,
                results
            )

            const updatedSubmissions = [
                ...submissions,
                newSubmission
            ]

            const updatedResults = [
                ...results,
                newResult
            ]

            // Save submission
            await writeDataAsync(
                submissionsFile,
                updatedSubmissions
            )

            try {
                // Save result
                await writeDataAsync(
                    resultsFile,
                    updatedResults
                )

            } catch (error) {

                // Restore original submissions if result saving fails
                try {
                    await writeDataAsync(
                        submissionsFile,
                        submissions
                    )
                } catch (rollbackError) {
                    console.error('Submission rollback failed:', rollbackError)
                }

                throw error
            }

            // Emit events after both records are saved
            eventHandler.emit(
                'submissionReceived',
                newSubmission
            )

            eventHandler.emit(
                'resultGenerated',
                newResult
            )

            return res.status(201).json({
                message: 'Submission successful and result generated',
                submission: newSubmission,
                result: newResult
            })
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            message: 'Error processing submission'
        })
    }
}

// Retrieve submission by ID
async function getSubmissionByID(req, res) {
    try {
        const submissions = await withWriteLock(
            () => readDataAsync(submissionsFile)
        )

        const submission = submissions.find(
            (submission) =>
                submission.submissionId === req.params.id
        )

        if (!submission) {
            return res.status(404).json({
                message: 'Submission not found'
            })
        }

        res.status(200).json(submission)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Error retrieving submission'
        })
    }
}

module.exports = {
    createSubmission,
    getSubmissionByID
}
