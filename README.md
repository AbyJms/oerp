# Online Examination and Result Processing API (OERP)

A RESTful API developed using Node.js and Express.js for managing
students, examinations, objective questions, answer submissions,
and automatic result evaluation.

## Features

- Student registration and management
- Examination creation and retrieval
- Objective question management
- Student answer submission
- Automatic marks and percentage calculation
- Grade assignment and result generation
- Duplicate submission prevention
- Centralized input validation
- Asynchronous JSON file storage
- Event-driven notifications using EventEmitter

## Technologies Used

- Node.js
- Express.js
- JavaScript
- JSON
- File System (fs)
- Path Module
- EventEmitter
- Promises and Async/Await
- Postman
- Nodemon

## Installation and Setup

Clone the repository:

```bash
git clone https://github.com/AbyJms/oerp.git
cd oerp
```

Install dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

For development with automatic server restart:

```bash
npm run dev
```

The server runs at:

http://localhost:4000

## Project Structure

```text
oerp/
├── controllers/
│   ├── examController.js
│   ├── questionController.js
│   ├── resultController.js
│   ├── studentController.js
│   └── submissionController.js
├── data/
│   ├── exams.json
│   ├── questions.json
│   ├── results.json
│   ├── students.json
│   └── submissions.json
├── routes/
│   ├── examRoutes.js
│   ├── questionRoutes.js
│   ├── resultRoutes.js
│   ├── studentRoutes.js
│   └── submissionRoutes.js
├── utils/
│   ├── eventHandler.js
│   ├── examValidation.js
│   ├── fileHandler.js
│   ├── questionValidation.js
│   ├── resultCalculator.js
│   ├── studentValidation.js
│   ├── submissionValidation.js
│   └── validation.js
├── postman/
│   └── OERP_Final_Acceptance.postman_collection.json
├── app.js
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## API Endpoints

### Student Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/students` | Register a student |
| GET | `/api/students` | Retrieve all students |
| GET | `/api/students/:id` | Retrieve a student by ID |
| PUT | `/api/students/:id` | Update student details |

### Examination Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/exams` | Create an examination |
| GET | `/api/exams` | Retrieve all examinations |
| GET | `/api/exams/:id` | Retrieve an examination by ID |

### Question Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/questions` | Add an objective question |
| GET | `/api/questions/exam/:examId` | Retrieve examination questions |

### Submission Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/submissions` | Submit answers and generate a result |
| GET | `/api/submissions/:id` | Retrieve a submission |

### Result Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/results` | Retrieve all results |
| GET | `/api/results/student/:studentId` | Retrieve student results |
| GET | `/api/results/exam/:examId` | Retrieve examination results |

## Application Workflow

1. Register a student.
2. Create an examination.
3. Add objective questions to the examination.
4. Retrieve questions without exposing correct answers.
5. Submit student answers.
6. Validate the submission.
7. Automatically evaluate the answers.
8. Calculate marks, percentage and grade.
9. Store the submission and generated result.
10. Retrieve examination results.

## Sample API Requests

### Register Student

POST `/api/students`

```json
{
    "name": "Sample Student",
    "email": "student@example.com",
    "courseName": "Computer Science",
    "status": "active"
}
```

### Create Examination

POST `/api/exams`

```json
{
    "title": "Computer Networks",
    "durationMinutes": 60,
    "totalMarks": 10,
    "status": "active"
}
```

### Add Question

POST `/api/questions`

```json
{
    "examId": "EX1",
    "questionText": "Which protocol provides reliable data transmission?",
    "options": ["TCP", "UDP", "IP", "ARP"],
    "correctAnswer": "TCP",
    "marks": 10
}
```

### Submit Answers

POST `/api/submissions`

```json
{
    "studentId": "STU001",
    "examId": "EX1",
    "answers": [
        {
            "questionId": "Q1",
            "selectedAnswer": "TCP"
        }
    ]
}
```

Use the actual IDs returned by the API when creating records.

## Validation Module

The shared `validation.js` module provides access to entity-specific
validation functions.

### Student Validation

- Required student details
- Valid email format
- Duplicate email prevention
- Valid student status

### Examination Validation

- Required examination title
- Positive examination duration
- Positive total marks
- Valid examination status

### Question Validation

- Valid examination reference
- Valid question text and answer options
- Prevention of duplicate options
- Correct answer must match an available option
- Positive question marks
- Combined question marks must not exceed examination marks

### Submission Validation

- Valid student and examination references
- Valid question IDs
- Questions must belong to the selected examination
- Selected answers must match available options
- Duplicate question answers are rejected
- Incomplete submissions are rejected
- Only one final submission per student per examination

### Result Validation

- Marks are calculated on the server
- Obtained marks cannot exceed total marks
- Percentage and grade are generated automatically

## Evaluation and Grading

Correct answers receive the assigned question marks. Incorrect
answers receive zero marks.

Percentage = (Marks Obtained / Total Marks) × 100

| Percentage | Grade |
|------------|-------|
| 90 and above | A+ |
| 80 to below 90 | A |
| 70 to below 80 | B |
| 60 to below 70 | C |
| 40 to below 60 | D |
| Below 40 | F |

A percentage of 40 or above is considered a Pass.

## EventEmitter

The application uses a shared EventEmitter module to notify
successful operations.

| Event | Trigger |
|-------|---------|
| examCreated | Successful examination creation |
| submissionReceived | Successful answer submission |
| resultGenerated | Successful result generation |

## Data Storage

The application uses JSON files for persistent storage.

The shared file-handling module provides asynchronous reading,
writing and serialized write operations.

## HTTP Status Codes

| Status Code | Meaning |
|-------------|---------|
| 200 | Successful request |
| 201 | Resource created successfully |
| 400 | Invalid request or validation failure |
| 404 | Resource not found |
| 409 | Duplicate or conflicting resource |
| 500 | Internal server error |

## API Testing

The project includes a Postman acceptance test collection:

`postman/OERP_Final_Acceptance.postman_collection.json`

### Running the Tests

1. Start the server using `npm start`.
2. Open Postman.
3. Import the acceptance test collection.
4. Open Collection Runner.
5. Run the complete collection in its original order.
6. Review the test results.

### Final Acceptance Test Results

| Measurement | Result |
|-------------|--------|
| API Endpoints | 14 |
| API Test Requests | 49 |
| Test Assertions | 98 |
| Passed | 98 |
| Failed | 0 |
| Pass Rate | 100% |

The collection tests successful requests, invalid inputs, duplicate
submissions, answer protection and automatic result evaluation.

Running the collection creates test records in the JSON data files.

## Team Members and Contributions

| Member | Module | Responsibilities |
|--------|--------|------------------|
| Aldrin | Student and File Management | Student registration, retrieval, update, unique ID generation and shared JSON file handling |
| Aibin | Examination and Event Management | Examination creation, retrieval, validation and EventEmitter |
| Adil | Question and Submission Management | Objective questions, answer submission, validation, duplicate prevention and result integration |
| Akshay | Result and Evaluation Management | Automatic evaluation, percentage calculation, grading, result storage and retrieval |

All members contributed to module integration, validation and testing.

## Project Scope

This project is an educational REST API using local JSON storage.
It does not implement authentication, authorization or a frontend.
Examination duration and status are stored attributes; timed examination
enforcement is outside the current implementation.

## License

ISC