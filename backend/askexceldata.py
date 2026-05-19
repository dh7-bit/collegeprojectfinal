from flask import Blueprint, request, jsonify
import requests
import json
import os
from flask_jwt_extended import jwt_required
from openpyxl import load_workbook
from dotenv import load_dotenv

load_dotenv()
chatquery = Blueprint("chatquery", __name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")


# =========================
# 1. GROQ PARSER FUNCTION
# =========================
def parse_query(user_input):

    url = "https://api.groq.com/openai/v1/chat/completions"

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": "llama-3.1-8b-instant",
        "messages": [
            {
                "role": "system",
                "content": """
You are an attendance query parser.

Return ONLY valid JSON:

{
  "intent": "attendance_query",
  "name": string or null,
  "date": "today | all | YYYY-MM-DD | null"
}

No explanation. Only JSON.
"""
            },
            {
                "role": "user",
                "content": user_input
            }
        ],
        "stream": False
    }

    res = requests.post(url, headers=headers, json=payload)
    res.raise_for_status()

    content = res.json()["choices"][0]["message"]["content"]

    return json.loads(content)


# =========================
# 2. CHAT QUERY API
# =========================
@chatquery.route("/chat-attendance", methods=["POST"])
@jwt_required()
def chat_attendance():

    data = request.get_json()
    user_input = data.get("query")

    if not user_input:
        return jsonify({"msg": "No query provided"}), 400

    try:

        # ======================
        # STEP 1: Parse query via Groq
        # ======================
        parsed = parse_query(user_input)

        print("PARSED:", parsed)

        intent = parsed.get("intent")
        name = parsed.get("name")
        date_filter = parsed.get("date")

        # ======================
        # STEP 2: Read Excel
        # ======================
        excel_file = "newattedanceverified.xlsx"

        if not os.path.exists(excel_file):
            return jsonify({
                "msg": "No attendance data found",
                "data": []
            })

        wb = load_workbook(excel_file)
        ws = wb.active

        results = []

        # ======================
        # STEP 3: Filter data
        # ======================
        for row in ws.iter_rows(min_row=2, values_only=True):

            email = row[0]
            datetime = str(row[1])

            date_only = datetime.split(" ")[0]

            # filter by name if given
            if name and name not in email:
                continue

            # filter by date
            if date_filter == "today":
                from datetime import datetime as dt
                if date_only != dt.now().strftime("%Y-%m-%d"):
                    continue

            elif date_filter and date_filter not in ["today", "all"]:
                if date_only != date_filter:
                    continue

            results.append({
                "email": email,
                "datetime": datetime
            })

        # ======================
        # STEP 4: Response
        # ======================
        return jsonify({
            "msg": "Query processed",
            "parsed": parsed,
            "result_count": len(results),
            "data": results
        })

    except Exception as e:
        print("ERROR:", e)
        return jsonify({
            "msg": "Server error",
            "error": str(e)
        }), 500