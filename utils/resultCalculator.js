
function calculateGrade(percentage) {
    if (percentage >= 90) return 'A+'
    if (percentage >= 80) return 'A'
    if (percentage >= 70) return 'B'
    if (percentage >= 60) return 'C'
    if (percentage >= 40) return 'D'

    return 'F'
}

// Calculate examination result
function calculateResult(submission, questions, exam) {
    if (!submission || !Array.isArray(questions) || !exam) {
        throw new Error('Invalid result calculation data')
    }

    const totalMarks = exam.totalMarks

    if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
        throw new Error('Invalid examination total marks')
    }

    // Retrieve examination questions
    const examQuestions = questions.filter(
        (question) => question.examId === exam.examId
    )

    const answers = submission.answers

    if (
        examQuestions.length === 0 ||
        !Array.isArray(answers) ||
        answers.length !== examQuestions.length
    ) {
        throw new Error('Incomplete examination submission')
    }

    let marksObtained = 0
    let totalQuestionMarks = 0

    const processedQuestions = new Set()

    for (const answer of answers) {

        const question = examQuestions.find(
            (q) => q.questionId === answer.questionId
        )

        if (!question) {
            throw new Error('Invalid question ID')
        }

        // Prevent duplicate question evaluation
        if (processedQuestions.has(answer.questionId)) {
            throw new Error('Duplicate question answer')
        }

        processedQuestions.add(answer.questionId)

        // Validate question marks
        if (!Number.isFinite(question.marks) || question.marks <= 0) {
            throw new Error('Invalid question marks')
        }

        totalQuestionMarks += question.marks

        // Ensure answers belong to the available options
        if (
            !Array.isArray(question.options) ||
            !question.options.includes(question.correctAnswer) ||
            !question.options.includes(answer.selectedAnswer)
        ) {
            throw new Error('Invalid answer option')
        }

        // Award marks for correct answers
        if (answer.selectedAnswer === question.correctAnswer) {
            marksObtained += question.marks
        }
    }

    // Account for floating-point arithmetic
    const tolerance = Number.EPSILON *
        Math.max(1, totalMarks, totalQuestionMarks)

    if (totalQuestionMarks - totalMarks > tolerance) {
        throw new Error('Question marks exceed examination total marks')
    }

    if (marksObtained - totalMarks > tolerance) {
        throw new Error('Obtained marks exceed examination total marks')
    }

    marksObtained = Math.min(marksObtained, totalMarks)

    // Calculate percentage
    const percentage = Number(
        ((marksObtained / totalMarks) * 100).toFixed(2)
    )

    const grade = calculateGrade(percentage)

    const status = grade === 'F' ? 'Fail' : 'Pass'

    return {
        marksObtained,
        totalMarks,
        percentage,
        grade,
        status
    }
}

module.exports = {
    calculateResult,
    calculateGrade
}
