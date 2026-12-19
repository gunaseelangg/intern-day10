import json
from flask import Flask, jsonify, render_template, request

from terminal_chatbot import DATA_FILE, answer_question, load_records

app = Flask(__name__)

# Load resume data and question-answer records once at startup
# using the existing terminal_chatbot.py helpers and data files.
resume_data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
qa_records = load_records()


def get_reply(message: str) -> str:
    reply = answer_question(message, resume_data, qa_records)
    if reply == "__EXIT__":
        return "Goodbye! Feel free to start a new chat whenever you have more questions."
    # terminal_chatbot.format_value uses literal "\\n" when joining list items of dicts.
    return reply.replace("\\n", "\n")


@app.route("/", methods=["GET"])
def home():
    return render_template("index.html", resume=resume_data)


@app.route("/chat", methods=["POST"])
def chat():
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message", "")).strip()
    if not message:
        return jsonify({"error": "Please enter a message."}), 400

    reply = get_reply(message)
    return jsonify({"reply": reply})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
