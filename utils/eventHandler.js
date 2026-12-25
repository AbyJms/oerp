const EventEmitter = require('events')

const eventHandler = new EventEmitter()

// Examination created event
eventHandler.on('examCreated', (exam) => {
    console.log(`Event: examCreated - ${exam.examId}`)
})

// Submission received event
eventHandler.on('submissionReceived', (submission) => {
    console.log(`Event: submissionReceived - ${submission.submissionId}`)
})

// Result generated event
eventHandler.on('resultGenerated', (result) => {
    console.log(`Event: resultGenerated - ${result.resultId}`)
})

module.exports = eventHandler