from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from db import users_collection

admin_bp = Blueprint("admin", __name__)

# ---------------------------
# ADMIN CHECK ROUTE
# ---------------------------
@admin_bp.route("/check-admin", methods=["GET"])
@jwt_required()
def check_admin():

    # 🔥 get email from JWT token
    email = get_jwt_identity()

    # 🔥 find user in DB
    user = users_collection.find_one({"email": email})

    if not user:
        return jsonify({
            "status": "error",
            "message": "User not found"
        }), 404

    # 🔥 check admin field
    if user.get("admin") == True:
        return jsonify({
            "status": "success",
            "message": "Admin verified"
        }), 200

    # ❌ not admin
    return jsonify({
        "status": "error",
        "message": "Not authorized"
    }), 401