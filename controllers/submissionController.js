
const path = require('path')

const { readData, writeData } = require('../utils/fileHandler')

const submissionsFile = path.join(__dirname, '../data/submissions.json')

function createSubmission(req, res) {
    const submissions = readData(submissionsFile)

    const newSubmission = {
        id: 'SUB' + (submissions.length + 1),
        studentId: req.body.studentId,
        examId: req.body.examId,
        answers: req.body.answers,
        submittedAt: new Date().toISOString(),
        status: 'submitted'
    }

    submissions.push(newSubmission)
    writeData(submissionsFile, submissions)

    res.status(201).json({
        msg: 'Submission created successfully',
        submission: newSubmission
    })
}

function getSubmissionByID(req, res) {
    const submissions = readData(submissionsFile)

    const submission = submissions.find((submission) => {
        return submission.id === req.params.id
    })

    if (!submission) {
        return res.status(404).json({
            msg: 'Submission not found'
        })
    }

    res.status(200).json(submission)
}

module.exports = {
    createSubmission,
    getSubmissionByID
}
