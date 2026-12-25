const express = require('express')

const app = express()

app.use(express.json());

// importing routes
const examRoutes = require('./routes/examRoutes') // Aibin
const questionRoutes = require('./routes/questionRoutes') // Aldrin
const resultRoutes = require('./routes/resultRoutes') // Akshay
const studentRoutes = require('./routes/studentRoutes') // Adil
const submissionRoutes = require('./routes/submissionRoutes') // Aldrin

// connecting routes
app.use('/api/exams', examRoutes)
app.use('/api/students',studentRoutes)
// app.use('/api/questions', questionRoutes)
// app.use('/api/results', resultRoutes)
// app.use('/api/exams', examRoutes)
// app.use('/api/exams', examRoutes)

const PORT = 4000
app.listen(4000, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})