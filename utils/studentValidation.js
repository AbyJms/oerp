function validateStudent(req, res, next) {
    const { name, email, courseName, status } = req.body || {}

    // Required field and data type validation
    if (
        typeof name !== 'string' || name.trim() === '' ||
        typeof email !== 'string' || email.trim() === '' ||
        typeof courseName !== 'string' || courseName.trim() === ''
    ) {
        return res.status(400).json({
            message: 'Name, email and courseName are required'
        })
    }

    // Email format validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email.trim())) {
        return res.status(400).json({
            message: 'Invalid email format'
        })
    }

    // Student status validation
    if (status !== undefined &&
        status !== 'active' &&
        status !== 'inactive') {
        return res.status(400).json({
            message: 'Status must be active or inactive'
        })
    }

    // Normalize the received values
    req.body.name = name.trim()
    req.body.email = email.trim().toLowerCase()
    req.body.courseName = courseName.trim()

    next()
}

module.exports = {
    validateStudent
}