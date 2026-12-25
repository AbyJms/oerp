
const path = require('path')

const {
    readDataAsync,
    writeDataAsync,
    withWriteLock
} = require('../utils/fileHandler')

const studentsFile = path.join(__dirname, '../data/students.json')

// Generate unique student ID
function generateStudentID(students) {
    let maxID = 0

    students.forEach((student) => {
        const number = Number(
            student.studentId.replace('STU', '')
        )

        if (number > maxID) {
            maxID = number
        }
    })

    return 'STU' + String(maxID + 1).padStart(3, '0')
}

// Register a new student
async function registerStudent(req, res) {
    try {
        return await withWriteLock(async () => {
            const students = await readDataAsync(studentsFile)

            const { name, email, courseName, status } = req.body

            // Check duplicate email
            const existingStudent = students.find(
                (student) =>
                    student.email.trim().toLowerCase() === email
            )

            if (existingStudent) {
                return res.status(409).json({
                    message: 'Email already registered'
                })
            }

            // Create new student
            const newStudent = {
                studentId: generateStudentID(students),
                name: name,
                email: email,
                courseName: courseName,
                status: status || 'active'
            }

            students.push(newStudent)

            await writeDataAsync(studentsFile, students)

            return res.status(201).json({
                message: 'Student registered successfully',
                student: newStudent
            })
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            message: 'Error registering student'
        })
    }
}

// Get all students
async function getStudents(req, res) {
    try {
        const students = await readDataAsync(studentsFile)

        res.status(200).json(students)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Error retrieving students'
        })
    }
}

// Get student by ID
async function getStudentByID(req, res) {
    try {
        const students = await readDataAsync(studentsFile)

        const student = students.find(
            (student) => student.studentId === req.params.id
        )

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            })
        }

        res.status(200).json(student)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Error retrieving student'
        })
    }
}

// Update student details
async function updateStudentById(req, res) {
    try {
        return await withWriteLock(async () => {
            const students = await readDataAsync(studentsFile)

            const id = req.params.id
            const { name, email, courseName, status } = req.body

            // Find student
            const student = students.find(
                (student) => student.studentId === id
            )

            if (!student) {
                return res.status(404).json({
                    message: 'Student not found'
                })
            }

            // Check duplicate email
            const existingStudent = students.find(
                (s) => s.email.trim().toLowerCase() === email &&
                       s.studentId !== id
            )

            if (existingStudent) {
                return res.status(409).json({
                    message: 'Email already registered'
                })
            }

            // Update student details
            student.name = name
            student.email = email
            student.courseName = courseName

            if (status !== undefined) {
                student.status = status
            }

            await writeDataAsync(studentsFile, students)

            return res.status(200).json({
                message: 'Student updated successfully',
                student: student
            })
        })

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            message: 'Error updating student'
        })
    }
}

module.exports = {
    registerStudent,
    getStudents,
    getStudentByID,
    updateStudentById
}
