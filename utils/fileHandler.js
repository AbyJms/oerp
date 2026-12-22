const fs = require('fs')
const path = require('path')

function readData(p) {
  const data = fs.readFileSync(p, 'utf8')
  return JSON.parse(data);
}

function writeData(p, data) {
  fs.writeFileSync(p, JSON.stringify(data, null, 4)) // four-space indentation
}

module.exports = {
  readData,
  writeData
}