
/*
 * Result Calculator
 * Online Examination and Result Processing API
 *
 * Responsibilities:
 * 1. Evaluate submitted answers.
 * 2. Calculate marks obtained.
 * 3. Calculate percentage.
 * 4. Assign grades.
 * 5. Determine pass/fail status.
 */

// Grade calculation
function calculateGrade(percentage) {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    return "F";
}

// Calculate examination result
function calculateResult(submission, questions, exam) {

    if (!submission || !Array.isArray(questions) || !exam) {
        throw new Error("Invalid result calculation data");
    }

    const examId = exam.examId || exam.id;
    const totalMarks = Number(exam.totalMarks ?? exam.mark);

    if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
        throw new Error("Invalid examination total marks");
    }

    // Get questions belonging to this examination
    const examQuestions = questions.filter(question =>
        String(question.examId) === String(examId)
    );

    if (examQuestions.length === 0) {
        throw new Error("No questions found for this examination");
    }

    if (!Array.isArray(submission.answers)) {
        throw new Error("Invalid submission answers");
    }

    const answers = submission.answers;

    // Check for incomplete submissions
    if (answers.length !== examQuestions.length) {
        throw new Error("Incomplete examination submission");
    }

    let marksObtained = 0;
    const processedQuestions = new Set();

    // Evaluate each submitted answer
    for (const answer of answers) {

        const questionId = answer.questionId || answer.id;

        const question = examQuestions.find(q =>
            String(q.questionId || q.id) === String(questionId)
        );

        if (!question) {
            throw new Error("Invalid question ID in submission");
        }

        if (processedQuestions.has(String(questionId))) {
            throw new Error("Duplicate question answer found");
        }

        processedQuestions.add(String(questionId));

        const marks = Number(question.marks);
        const correctAnswer = question.correctAnswer;

        const selectedAnswer =
            answer.selectedOption ??
            answer.answer ??
            answer.selectedAnswer;

        if (!Number.isFinite(marks) || marks <= 0) {
            throw new Error("Invalid question marks");
        }

        if (correctAnswer === undefined || correctAnswer === null) {
            throw new Error("Correct answer missing for question");
        }

        if (selectedAnswer === undefined || selectedAnswer === null) {
            throw new Error("Incomplete answer found");
        }

        // Validate selected option
        if (Array.isArray(question.options)) {
            const validOptions = question.options.map(option =>
                typeof option === "object"
                    ? String(option.value ?? option.optionId ?? option.text)
                    : String(option)
            );

            if (!validOptions.includes(String(selectedAnswer))) {
                throw new Error("Invalid answer option");
            }
        }

        // Compare submitted answer with correct answer
        if (
            String(selectedAnswer).trim().toLowerCase() ===
            String(correctAnswer).trim().toLowerCase()
        ) {
            marksObtained += marks;
        }
    }

    if (marksObtained > totalMarks) {
        throw new Error("Obtained marks exceed examination total marks");
    }

    // Calculate percentage
    const percentage = Number(
        ((marksObtained / totalMarks) * 100).toFixed(2)
    );

    // Assign grade and status
    const grade = calculateGrade(percentage);
    const status = percentage >= 40 ? "Pass" : "Fail";

    return {
        marksObtained,
        totalMarks,
        percentage,
        grade,
        status
    };
}

module.exports = {
    calculateResult,
    calculateGrade
};
