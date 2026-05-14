from pypdf import PdfReader
import json
import re

def extract_text(pdf_path):
    reader = PdfReader(pdf_path)
    text = ""
    for page in reader.pages:
        text += page.extract_text() + "\n"
    return text

def parse_into_json(text):
    variants = re.split(r'ВАРИАНТ\s+(\d+)', text)
    all_questions = []
    for i in range(1, len(variants), 2):
        var_num = variants[i]
        var_content = variants[i+1]
        q_matches = re.finditer(r'(\d+)\.\s+(.*?)(?=\s+\d+\.\s+|$)', var_content, re.DOTALL)
        for q_match in q_matches:
            q_num = q_match.group(1)
            q_full_text = q_match.group(2)
            opt_matches = list(re.finditer(r'([A-E])\)\s+(.*?)(?=\s+[A-E]\)\s+|$)', q_full_text, re.DOTALL))
            if opt_matches:
                q_text = q_full_text[:opt_matches[0].start()].strip()
                options = {}
                for opt in opt_matches:
                    options[opt.group(1)] = opt.group(2).strip()
                all_questions.append({
                    "id": f"v{var_num}_q{q_num}",
                    "variant": int(var_num),
                    "number": int(q_num),
                    "question": q_text,
                    "options": options,
                    "answer": ""
                })
    return all_questions

pdf_path = "Экз вопросы 2 курс ПМ04русс .pdf"
text = extract_text(pdf_path)
questions = parse_into_json(text)
with open("questions_temp.json", "w", encoding="utf-8") as f:
    json.dump(questions, f, ensure_ascii=False, indent=2)
print(f"Extracted {len(questions)} questions.")
