const path = require('path');

const { readData, writeData } = require('../utils/fileHandler');

const studentsFile = path.join(__dirname, '../data/students.json');

// Generate unique student ID
function generateStudentID(students) {
    let maxID = 0;

    students.forEach((student) => {
        const number = Number(student.id.replace('STU', ''));

        if (number > maxID) {
            maxID = number;
        }
    });

    return 'STU' + String(maxID + 1).padStart(3, '0');
}

// Register a new student
function registerStudent(req, res) {
    try {
        const students = readData(studentsFile);

        const { name, email, courseName } = req.body;

        // Check required fields
        if (!name || !email || !courseName ) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        // Check whether email already exists
        const existingStudent = students.find(
            (student) => student.email === email
        );

        if (existingStudent) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        // Create new student
        const newStudent = {
            id: generateStudentID(students),
            name: name,
            email: email,
            courseName: courseName
        };

        // Add student to array
        students.push(newStudent);

        // Save updated data
        writeData(studentsFile, students);

        res.status(201).json({
            message: 'Student registered successfully',
            student: newStudent
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error registering student'
        });
    }
}

// Get all students
function getStudents(req, res) {
    try {
        const students = readData(studentsFile);

        res.status(200).json(students);

    } catch (error) {
        res.status(500).json({
            message: 'Error retrieving students'
        });
    }
}

// Get student by ID
function getStudentByID(req, res) {
    try {
        const students = readData(studentsFile);

        const student = students.find(
            (student) => student.id === req.params.id
        );

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json(student);

    } catch (error) {
        res.status(500).json({
            message: 'Error retrieving student'
        });
    }
}
function updateStudentById(req, res) {
    try {
        const students = readData(studentsFile);

        const id = req.params.id;
        const { name, email, courseName } = req.body;

        // Find student by ID
        const student = students.find(
            (student) => student.id === id
        );

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        // Check required fields
        if (!name || !email || !courseName) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        // Check duplicate email
        const existingStudent = students.find(
            (s) => s.email === email && s.id !== id
        );

        if (existingStudent) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        // Update only student details
        student.name = name;
        student.email = email;
        student.courseName = courseName;

        // Save updated data
        writeData(studentsFile, students);

        res.status(200).json({
            message: 'Student updated successfully',
            student: student
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error updating student'
        });
    }
}
module.exports = {
    registerStudent,
    getStudents,
    getStudentByID,
    updateStudentById
};