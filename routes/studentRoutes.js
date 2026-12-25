const express = require('express')
const router = express.Router()

const studentController = require('../controllers/studentController')

const { validateStudent } = require('../utils/validation')

// Register student
router.post('/', validateStudent, studentController.registerStudent)

// Get all students
router.get('/', studentController.getStudents)

// Get student by ID
router.get('/:id', studentController.getStudentByID)

// Update student
router.put('/:id', validateStudent, studentController.updateStudentById)

module.exports = router