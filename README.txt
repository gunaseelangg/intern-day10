GUNASEELAN RESUME QUESTION-ANSWER CHATBOT

Created from the uploaded resume.

Files:
- terminal_chatbot.py
- resume_data.json
- question_answers.xlsx
- requirements.txt

Google Colab:
1. Upload this ZIP using files.upload().
2. Extract it.
3. Run the cells below.

Cell 1:
from google.colab import files
import zipfile, os
uploaded = files.upload()
zip_name = next(f for f in uploaded if f.lower().endswith(".zip"))
folder = "/content/Gunaseelan_Resume_QA_Chatbot"
os.makedirs(folder, exist_ok=True)
with zipfile.ZipFile("/content/" + zip_name) as z:
    z.extractall(folder)

Cell 2:
!pip -q install openpyxl

Cell 3:
%cd /content/Gunaseelan_Resume_QA_Chatbot
!python terminal_chatbot.py

To teach more question phrasings, add rows in question_answers.xlsx.
Use the same Data_Path for questions that should return the same JSON value.
Answers are fetched from resume_data.json, not copied from the Excel answer column.

This chatbot uses Python fuzzy string matching and does not use an AI/ML model or external API.
