function validateExam(req, res, next) {
    const {
        title,
        desc,
        date,
        time,
        durationMinutes,
        totalMarks,
        status
    } = req.body || {}

    // Validate examination title
    if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({
            message: 'Exam title is required'
        })
    }

    // Validate duration
    if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
        return res.status(400).json({
            message: 'Duration must be a positive integer'
        })
    }

    // Validate total marks
    if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
        return res.status(400).json({
            message: 'Total marks must be a positive number'
        })
    }

    // Validate status
    const validStatuses = ['scheduled', 'active', 'completed']

    if (status !== undefined && !validStatuses.includes(status)) {
        return res.status(400).json({
            message: 'Invalid examination status'
        })
    }

    // Validate optional fields
    if (
        (desc !== undefined && typeof desc !== 'string') ||
        (date !== undefined && typeof date !== 'string') ||
        (time !== undefined && typeof time !== 'string')
    ) {
        return res.status(400).json({
            message: 'Description, date and time must be strings'
        })
    }

    req.body.title = title.trim()

    next()
}

module.exports = {
    validateExam
}