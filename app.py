from flask import Flask, render_template, request, jsonify

import os

from dotenv import load_dotenv

import google.generativeai as genai

load_dotenv()

app = Flask(__name__)

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

@app.route("/")

def home():

    return render_template("index.html")

@app.route("/api/generate_plan", methods=["POST"])

def generate_plan():

    data = request.json

    subject = data.get("subject", "General Studies")

    goal_type = data.get("goal_type", "short-term")

    hours = int(data.get("hours_per_week", 5))

    steps = [

        {"title": f"Learn basics of {subject}", "weeks": 2},

        {"title": f"Practice {subject} exercises", "weeks": 3},

        {"title": f"Mini project in {subject}", "weeks": 4},

    ]

    resources = [

        {"title": "FreeCodeCamp", "url": "https://www.freecodecamp.org/"},

        {"title": "GeeksforGeeks", "url": "https://www.geeksforgeeks.org/"},

    ]

    total_weeks = sum(s["weeks"] for s in steps)

    summary = f"A {goal_type} learning plan for {subject}. Estimated {total_weeks} weeks with {hours} hrs/week."

    return jsonify({"ok": True, "plan": {"summary": summary, "steps": steps, "resources": resources}})

@app.route("/api/chat", methods=["POST"])

def chat():

    data = request.json

    question = data.get("question", "")

    if not question.strip():

        return jsonify({"ok": False, "error": "Empty question"}), 400

    try:

        response = genai.chat.create(

            model="gemini-2.5-chat",

            messages=[

                {"role": "system", "content": "You are a friendly AI tutor. Answer clearly, use emojis, and provide examples or tables if needed."},

                {"role": "user", "content": question}

            ]

        )

        answer = response.last.response

        return jsonify({"ok": True, "answer": answer})

    except Exception as e:

        return jsonify({"ok": True, "answer": f"Oops! Something went wrong 😅. {str(e)}"})

if __name__ == "__main__":

    app.run(debug=True)