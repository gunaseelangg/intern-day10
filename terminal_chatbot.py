import json
import re
import difflib
from pathlib import Path
from openpyxl import load_workbook

BASE = Path(__file__).resolve().parent
DATA_FILE = BASE / "resume_data.json"
EXCEL_FILE = BASE / "question_answers.xlsx"

STOP = {"a","an","the","is","are","am","do","does","did","you","your","me","my",
        "i","we","please","can","could","would","tell","show","give","about",
        "what","who","which","how","when","where","to","of","in","for","and",
        "or","by","it","this","that","have","has"}

def normalize(text):
    return " ".join(re.findall(r"[a-z0-9]+", text.lower()))

def tokens(text):
    return set(normalize(text).split()) - STOP

def get_value(data, path):
    value = data
    for part in path.split("."):
        value = value[int(part)] if isinstance(value, list) else value[part]
    return value

def format_value(value):
    if isinstance(value, list):
        if value and isinstance(value[0], dict):
            return "\\n".join(
                str(item.get("name", "")) + ": " + str(item.get("details", item.get("description", "")))
                for item in value
            )
        return ", ".join(map(str, value))
    if isinstance(value, dict):
        return "; ".join(f"{k}: {format_value(v)}" for k, v in value.items())
    return str(value)

def similarity(user_question, example_question):
    a, b = normalize(user_question), normalize(example_question)
    ta, tb = tokens(user_question), tokens(example_question)
    if not ta or not tb:
        return 0.0
    overlap = len(ta & tb) / max(1, len(ta | tb))
    fuzzy = difflib.SequenceMatcher(None, a, b).ratio()
    return 0.72 * overlap + 0.28 * fuzzy

def load_records():
    workbook = load_workbook(EXCEL_FILE, read_only=True, data_only=True)
    sheet = workbook["Question_Answers"]
    records = []
    for intent, question, data_path, answer in sheet.iter_rows(min_row=2, values_only=True):
        if question and data_path:
            records.append((str(intent), str(question), str(data_path)))
    workbook.close()
    return records

def answer_question(question, data, records):
    q = normalize(question)
    if q in {"exit", "quit", "bye", "goodbye"}:
        return "__EXIT__"
    if q in {"hi", "hello", "hey", "hii", "good morning", "good afternoon"}:
        return "Hello! I'm your resume chatbot. Ask me about education, skills or projects."
    ranked = sorted(
        ((similarity(question, row[1]), row) for row in records),
        key=lambda item: item[0],
        reverse=True
    )
    if not ranked or ranked[0][0] < 0.30:
        return "I couldn't confidently match that question. Try another wording or add a question to question_answers.xlsx."
    best_score, best = ranked[0]
    if len(ranked) > 1 and best_score - ranked[1][0] < 0.025 and best[0] != ranked[1][1][0]:
        return "Could you ask more specifically? I found more than one possible topic."
    try:
        return format_value(get_value(data, best[2]))
    except (KeyError, IndexError, ValueError, TypeError):
        return "That information is not available in resume_data.json."

def main():
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    records = load_records()
    print("=" * 55)
    print("       GUNASEELAN'S RESUME CHATBOT")
    print("=" * 55)
    print("Ask about education, skills, projects and experience.")
    print("Type 'exit' to stop.\\n")
    while True:
        try:
            question = input("You: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\\nBot: Goodbye!")
            break
        answer = answer_question(question, data, records)
        if answer == "__EXIT__":
            print("Bot: Goodbye!")
            break
        print("Bot:", answer, "\\n")

if __name__ == "__main__":
    main()
