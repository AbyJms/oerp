const express = require('express')

const app = express()

app.use(express.json())

// Importing routes
const examRoutes = require('./routes/examRoutes')
const questionRoutes = require('./routes/questionRoutes')
const resultRoutes = require('./routes/resultRoutes')
const studentRoutes = require('./routes/studentRoutes')
const submissionRoutes = require('./routes/submissionRoutes')

// Connecting routes
app.use('/api/exams', examRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/questions', questionRoutes)
app.use('/api/submissions', submissionRoutes)
app.use('/api/results', resultRoutes)

const PORT = 4000

const server = app.listen(PORT)

server.on('listening', () => {
    console.log(`Server running on http://localhost:${PORT}`)
})

server.on('error', (error) => {
    console.error(`Server failed to start: ${error.message}`)
    process.exitCode = 1
})