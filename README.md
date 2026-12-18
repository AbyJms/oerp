# Online Examination and Result Processing API

_Install the required dependencies before everything_

```bash
npm install express
npm install nodemon --save-dev
```

## Work Split

| Member     | Assigned Files                                                                                                                       | Responsibilities                                                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Adil**   | `studentRoutes.js`, `studentController.js`, `students.json`, `fileHandler.js`                                                        | Student registration, retrieving student details, unique student ID generation, validation, and shared JSON file handling using `fs`, `path`, and `async/await`.                    |
| **Aibin**  | `examRoutes.js`, `examController.js`, `exams.json`, `eventHandler.js`                                                                | Examination creation and retrieval, exam validation, duration and status management, and implementing EventEmitter events (`examCreated`, `submissionReceived`, `resultGenerated`). |
| **Aldrin** | `questionRoutes.js`, `questionController.js`, `submissionRoutes.js`, `submissionController.js`, `questions.json`, `submissions.json` | Adding and retrieving objective questions, accepting student submissions, validating answers, preventing duplicate submissions, and integrating result calculation.                 |
| **Akshay** | `resultRoutes.js`, `resultController.js`, `results.json`, `resultCalculator.js`                                                      | Automatic answer evaluation, marks and percentage calculation, grade assignment, result generation, storage, and result retrieval.                                                  |
