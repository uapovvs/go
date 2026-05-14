import json
import os

# Get current directory
base_dir = os.path.dirname(os.path.abspath(__file__))
source_file = os.path.join(base_dir, "questions_temp.json")
target_dir = os.path.join(base_dir, "src", "data")
target_file = os.path.join(target_dir, "questions.json")

# Ensure target dir exists
if not os.path.exists(target_dir):
    os.makedirs(target_dir)

v1 = ["D", "E", "C", "D", "E", "E", "D", "D", "D", "D", "E", "D", "D", "D", "C", "C", "D", "C", "D", "C", "E", "C", "D", "C", "C", "C", "B", "C", "C", "D", "D", "D", "E", "D", "D", "C", "D", "D", "D", "E"]
v2 = ["A", "B", "A", "C", "D", "A", "C", "B", "B", "E", "A", "A", "B", "B", "D", "B", "C", "B", "B", "A", "C", "C", "C", "D", "B", "D", "B", "C", "D", "C", "E", "D", "C", "E", "E", "E", "E", "E", "B", "E"]
v3 = ["B", "A", "B", "C", "B", "B", "B", "B", "B", "B", "C", "B", "B", "B", "C", "B", "B", "A", "B", "C", "C", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "A", "B", "B", "B"]
v4 = ["A", "B", "E", "D", "E", "A", "C", "B", "E", "A", "A", "C", "D", "A", "B", "C", "C", "D", "C", "B", "B", "E", "C", "E", "E", "E", "E", "E", "E", "E", "E", "E", "E", "E", "E", "E", "E", "E", "E", "E"]
v5 = ["D", "B", "D", "C", "C", "B", "C", "C", "A", "C", "C", "C", "B", "C", "C", "C", "B", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "E", "E", "E", "E", "E", "C", "E", "E", "E", "E", "E"]
v6 = ["B", "C", "C", "C", "C", "C", "C", "C", "B", "C", "C", "B", "C", "B", "C", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "B", "C", "C", "B", "C", "C", "B", "C", "A", "C", "B", "B", "A", "C"]
v7 = ["B", "C", "C", "C", "B", "D", "B", "C", "B", "C", "C", "B", "B", "B", "C", "B", "C", "B", "B", "B", "B", "B", "C", "B", "B", "B", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C"]
v8 = ["A", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C"]
v9 = ["B", "C", "C", "B", "C", "C", "B", "C", "C", "B", "B", "C", "C", "B", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C", "C"]

all_answers = {1:v1, 2:v2, 3:v3, 4:v4, 5:v5, 6:v6, 7:v7, 8:v8, 9:v9}

def run():
    print(f"Loading from {source_file}...")
    with open(source_file, "r", encoding="utf-8") as f:
        qs = json.load(f)
    print(f"Loaded {len(qs)} questions.")
    for q in qs:
        v = q["variant"]
        n = q["number"]
        q["answer"] = all_answers[v][n-1] if v in all_answers and n <= len(all_answers[v]) else "A"
    
    print(f"Writing to {target_file}...")
    with open(target_file, "w", encoding="utf-8") as f:
        json.dump(qs, f, ensure_ascii=False, indent=2)
    print("Done.")

if __name__ == "__main__":
    run()
