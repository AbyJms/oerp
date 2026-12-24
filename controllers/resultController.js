
/*
 * Result Controller
 * Handles automatic result generation and retrieval.
 */

const path = require("path");

const { readData, writeData } = require("../utils/fileHandler");

const { calculateResult } = require("../utils/resultCalculator");

const studentsFile = path.join(__dirname, "../data/students.json");
const examsFile = path.join(__dirname, "../data/exams.json");
const questionsFile = path.join(__dirname, "../data/questions.json");
const submissionsFile = path.join(__dirname, "../data/submissions.json");
const resultsFile = path.join(__dirname, "../data/results.json");


// Generate result automatically after final submission
function generateResultFromSubmission(submission) {

    try {

        const students = readData(studentsFile);
        const exams = readData(examsFile);
        const questions = readData(questionsFile);
        const results = readData(resultsFile);

        const studentId = submission.studentId;
        const examId = submission.examId;

        // Verify student existence
        const student = students.find(s =>
            String(s.studentId || s.id) === String(studentId)
        );

        if (!student) {
            throw new Error("Student not found");
        }

        // Verify examination existence
        const exam = exams.find(e =>
            String(e.examId || e.id) === String(examId)
        );

        if (!exam) {
            throw new Error("Examination not found");
        }

        // Prevent duplicate results
        const existingResult = results.find(result =>
            String(result.studentId) === String(studentId) &&
            String(result.examId) === String(examId)
        );

        if (existingResult) {
            throw new Error("Result already generated for this examination");
        }

        // Only final submissions should be evaluated
        if (submission.status !== "submitted" &&
            submission.status !== "final") {
            throw new Error("Submission is not finalized");
        }

        // Calculate marks, percentage and grade
        const evaluation = calculateResult(
            submission,
            questions,
            exam
        );

        // Generate unique result ID
        const resultId = `RES${Date.now()}`;

        const newResult = {
            resultId,
            studentId,
            examId,
            marksObtained: evaluation.marksObtained,
            totalMarks: evaluation.totalMarks,
            percentage: evaluation.percentage,
            grade: evaluation.grade,
            status: evaluation.status,
            generatedAt: new Date().toISOString()
        };

        // Save result
        results.push(newResult);
        writeData(resultsFile, results);

        return newResult;

    } catch (error) {
        throw error;
    }
}


// GET all results
function getAllResults(req, res) {

    try {

        const results = readData(resultsFile);

        res.status(200).json({
            success: true,
            count: results.length,
            results
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// GET results by student ID
function getResultsByStudent(req, res) {

    try {

        const studentId = req.params.studentId;

        const students = readData(studentsFile);

        const student = students.find(s =>
            String(s.studentId || s.id) === String(studentId)
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const results = readData(resultsFile);

        const studentResults = results.filter(result =>
            String(result.studentId) === String(studentId)
        );

        res.status(200).json({
            success: true,
            studentId,
            count: studentResults.length,
            results: studentResults
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// GET results by examination ID
function getResultsByExam(req, res) {

    try {

        const examId = req.params.examId;

        const exams = readData(examsFile);

        const exam = exams.find(e =>
            String(e.examId || e.id) === String(examId)
        );

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: "Examination not found"
            });
        }

        const results = readData(resultsFile);

        const examResults = results.filter(result =>
            String(result.examId) === String(examId)
        );

        res.status(200).json({
            success: true,
            examId,
            count: examResults.length,
            results: examResults
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


module.exports = {
    generateResultFromSubmission,
    getAllResults,
    getResultsByStudent,
    getResultsByExam
};
