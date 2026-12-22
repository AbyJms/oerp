const path = require('path')

const {readData, writeData } = require('../utils/fileHandler')

const examsFile = path.join(__dirname, '../data/exams.json')

function createExam(req, res) {
  const exams = readData(examsFile)
  const newExam = {
    id : 'EX' + (exams.length + 1),
    name : req.body.name,
    desc : req.body.desc,
    date : req.body.date,
    time : req.body.time,
    mark : req.body.mark
  }
  exams.push(newExam);
  writeData(examsFile, exams)

  res.status(201).json({
    msg : 'Exam created successfully',
    exam : newExam
  })
}

function getExams(req, res) {
  const exams = readData(examsFile);
  res.status(200).json(exams);
}

function getExamByID(req, res) {
  const exams = readData(examsFile);
  const exam = exams.find((exam) => {
    return exam.id === req.params.id;
  })

  if(!exam) {
    return res.status(404).json({
      msg : 'ExamNotFound'
    })
  }
  res.status(200).json(exam);
}

module.exports = {
  createExam,
  getExams,
  getExamByID
};