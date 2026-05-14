from pypdf import PdfReader
import json, re, os, sys

# Find the PDF by looking in current directory
pdf_file = None
for f in os.listdir('.'):
    if f.endswith('.pdf'):
        pdf_file = f
        break

if not pdf_file:
    print("PDF not found in current directory!")
    sys.exit(1)

print(f"Found PDF: {pdf_file}")

def extract_text(path):
    reader = PdfReader(path)
    text = ""
    for page in reader.pages:
        text += page.extract_text() + "\n"
    return text

v1 = ["D","E","C","D","E","E","D","D","D","D","E","D","D","D","C","C","D","C","D","C","E","C","D","C","C","C","B","C","C","D","D","D","E","D","D","C","D","D","D","E"]
v2 = ["A","B","A","C","D","A","C","B","B","E","A","A","B","B","D","B","C","B","B","A","C","C","C","D","B","D","B","C","D","C","E","D","C","E","E","E","E","E","B","E"]
v3 = ["B","A","B","C","B","B","B","B","B","B","C","B","B","B","C","B","B","A","B","C","C","B","B","B","B","B","B","B","B","B","B","B","B","B","B","B","A","B","B","B"]
v4 = ["A","B","E","D","E","A","C","B","E","A","A","C","D","A","B","C","C","D","C","B","B","E","C","E","E","E","E","E","E","E","E","E","E","E","E","E","E","E","E","E"]
v5 = ["D","B","D","C","C","B","C","C","A","C","C","C","B","C","C","C","B","C","C","C","C","C","C","C","C","C","C","C","C","E","E","E","E","E","C","E","E","E","E","E"]
v6 = ["B","C","C","C","C","C","C","C","B","C","C","B","C","B","C","B","B","B","B","B","B","B","B","B","B","B","B","C","C","B","C","C","B","C","A","C","B","B","A","C"]
v7 = ["B","C","C","C","B","D","B","C","B","C","C","B","B","B","C","B","C","B","B","B","B","B","C","B","B","B","C","C","C","C","C","C","C","C","C","C","C","C","C","C"]
v8 = ["A","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C"]
v9 = ["B","C","C","B","C","C","B","C","C","B","B","C","C","B","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C","C"]

all_answers = {1:v1,2:v2,3:v3,4:v4,5:v5,6:v6,7:v7,8:v8,9:v9}

def parse_questions(text):
    variants = re.split(r'ВАРИАНТ\s+(\d+)', text)
    qs = []
    for i in range(1, len(variants), 2):
        var_num = int(variants[i])
        content = variants[i+1]
        matches = re.finditer(r'(\d+)\.\s+(.*?)(?=\s+\d+\.\s+|$)', content, re.DOTALL)
        for m in matches:
            q_num = int(m.group(1))
            full = m.group(2)
            opts = list(re.finditer(r'([A-E])\)\s+(.*?)(?=\s+[A-E]\)\s+|$)', full, re.DOTALL))
            if opts:
                q_text = full[:opts[0].start()].strip()
                options = {o.group(1): o.group(2).strip() for o in opts}
                ans = all_answers[var_num][q_num-1] if var_num in all_answers and q_num <= len(all_answers[var_num]) else "A"
                qs.append({
                    "id": f"v{var_num}_q{q_num}",
                    "variant": var_num,
                    "number": q_num,
                    "question": q_text,
                    "options": options,
                    "answer": ans
                })
    return qs

text = extract_text(pdf_file)
questions = parse_questions(text)

out_dir = os.path.join("src","data")
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "questions.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(questions, f, ensure_ascii=False, indent=2)
print(f"Saved {len(questions)} questions to {out_path}")
