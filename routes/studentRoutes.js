const express = require('express');

const router = express.Router();

const studentController = require('../controllers/studentController');

// Register student
router.post('/', studentController.registerStudent);

// Get all students
router.get('/', studentController.getStudents);

// Get student by ID
router.get('/:id', studentController.getStudentByID);

router.put('/:id',studentController.updateStudentById);

module.exports = router;