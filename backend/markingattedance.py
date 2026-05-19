from flask import jsonify, Blueprint, request
import requests
from dotenv import load_dotenv
from flask_jwt_extended import jwt_required
import os
import json
from datetime import datetime

from openpyxl import Workbook, load_workbook

load_dotenv()

livemarking = Blueprint('livemarking', __name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

ATTENDANCE_FILE = "newattedanceverified.xlsx"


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

    res = requests.post(
        url,
        headers=headers,
        json=payload
    )

    res.raise_for_status()

    content = res.json()["choices"][0]["message"]["content"]

    return json.loads(content)


@livemarking.route('/livemarking', methods=['POST'])
@jwt_required()
def live():

    try:

        data = request.get_json()

        text = data.get('query')

        parsed = parse_query(text)

        print(text)

        print(parsed)

        # GET NAME
        name = parsed.get("name")

        if not name:

            return jsonify({
                "error": "Name not found"
            }), 400

        # CURRENT DATETIME
        current_time = datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        )

        # CREATE EXCEL FILE IF NOT EXISTS
        if not os.path.exists(ATTENDANCE_FILE):

            wb = Workbook()

            ws = wb.active

            ws.title = "Attendance"

            # HEADER
            ws.append([
                "Name",
                "Datetime"
            ])

            wb.save(ATTENDANCE_FILE)

        # LOAD EXISTING FILE
        wb = load_workbook(ATTENDANCE_FILE)

        ws = wb.active

        # ADD ATTENDANCE ROW
        ws.append([
            name,
            current_time
        ])

        # SAVE FILE
        wb.save(ATTENDANCE_FILE)

        return jsonify({
            "message": "Attendance marked",
            "name": name,
            "time": current_time
        }), 201

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500