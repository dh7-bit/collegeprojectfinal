import requests
from flask import Blueprint, jsonify, request
from db import users_collection
from flask_jwt_extended import create_access_token
from datetime import timedelta

google_bp = Blueprint("auth", __name__)

# ---------------------------
# Google Signup / Login
# ---------------------------
@google_bp.route('/googlesignup', methods=['POST'])
def googlesignup():

    data = request.json
    id_token = data.get("id_token")

    if not id_token:
        return jsonify({
            "status": "error",
            "message": "id_token is required"
        }), 400

    # Verify Google token
    google_url = f"https://oauth2.googleapis.com/tokeninfo?id_token={id_token}"
    response = requests.get(google_url)

    if response.status_code != 200:
        return jsonify({
            "status": "error",
            "message": "Invalid Google token"
        }), 401

    user_info = response.json()

    email = user_info.get("email")
    name = user_info.get("name")

    # ---------------------------
    # CHECK USER IN DB
    # ---------------------------
    user = users_collection.find_one({"email": email})

    # If user does NOT exist → insert
    if not user:
        users_collection.insert_one({
            "name": name,
            "email": email,
            "admin": False
        })

    # ---------------------------
    # CREATE JWT TOKEN
    # ---------------------------
    token = create_access_token(
        identity=email,
        expires_delta=timedelta(days=7)
    )

    return jsonify({
        "status": "success",
        "message": "Login successful",
        "user": {
            "name": name,
            "email": email,
            "admin": False
        },
        "token": token   # 🔥 SEND JWT TO FRONTEND
    })