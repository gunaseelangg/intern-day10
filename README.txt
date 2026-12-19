# ALMNIKA – Personal Chatbot

## About the Project

ALMNIKA is a Python-based personal chatbot that answers questions about Gunaseelan's profile, education, technical skills, projects, and achievements.

The chatbot uses predefined personal information stored in JSON and question-answer pairs stored in an Excel file.

## Features

- Answers questions about personal information.
- Provides education and academic details.
- Explains technical skills and projects.
- Supports different phrasings of similar questions.
- Uses fuzzy matching to find the most relevant question.
- Simple terminal-based interface.

## Technologies Used

- Python
- JSON
- Excel
- OpenPyXL
- Difflib

## Project Structure

```text
gunagpt/
│
├── terminal_chatbot.py
├── resume_data.json
├── question_answers.xlsx
├── requirements.txt
└── README.md
```

## Installation

1. Install Python 3.11 or later.
2. Open PowerShell in the project folder.
3. Install the required packages:

```bash
python -m pip install -r requirements.txt
```

## Run the Project

Execute the following command:

```bash
python terminal_chatbot.py
```

## How It Works

1. The user enters a question.
2. The chatbot preprocesses and normalizes the question.
3. It compares the question with predefined questions using text similarity and keyword matching.
4. It retrieves the corresponding answer from the Excel file or personal JSON data.
5. The answer is displayed in the terminal.

## Important Note

This project does not use external APIs, LLMs, AI/ML models, or embedding models. It works using Python logic and locally stored data.

## Author

**Gunaseelan G**

B.E. Computer Science and Engineering Student

Tiruppur, Tamil Nadu, India
