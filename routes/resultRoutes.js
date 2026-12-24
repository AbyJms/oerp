
const express = require("express");

const router = express.Router();

const resultController = require("../controllers/resultController");

// GET all examination results
router.get("/", resultController.getAllResults);

// GET results of a particular student
router.get("/student/:studentId", resultController.getResultsByStudent);

// GET results of a particular examination
router.get("/exam/:examId", resultController.getResultsByExam);

module.exports = router;
