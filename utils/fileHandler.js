const fs = require('fs')
const { randomUUID } = require('crypto')

// Asynchronous file reading
async function readDataAsync(p) {
    const data = await fs.promises.readFile(p, 'utf8')
    return JSON.parse(data)
}

// Asynchronous file writing
async function writeDataAsync(p, data) {
    const tempFile = p + '.' + randomUUID() + '.tmp'

    try {
        await fs.promises.writeFile(
            tempFile,
            JSON.stringify(data, null, 4),
            'utf8'
        )

        await fs.promises.rename(tempFile, p)

    } catch (error) {
        await fs.promises.unlink(tempFile).catch(() => {})
        throw error
    }
}

// Serialize operations requiring exclusive access
let writeQueue = Promise.resolve()

function withWriteLock(task) {
    const result = writeQueue.then(task)

    writeQueue = result.catch(() => {})

    return result
}

module.exports = {
    readDataAsync,
    writeDataAsync,
    withWriteLock
}