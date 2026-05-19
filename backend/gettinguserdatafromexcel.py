import pandas as pd
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

attendance_bp = Blueprint("attendance", __name__)

# ---------------------------
# GET LOGGED IN STUDENT ATTENDANCE
# ---------------------------
@attendance_bp.route("/my-attendance", methods=["GET"])
@jwt_required()
def my_attendance():

    try:

        
        email = get_jwt_identity()

        print("TOKEN EMAIL:", email)

        
        email = str(email).strip().lower()

        
        df = pd.read_excel("newattedanceverified.xlsx", header=None)

        
        df.columns = ["email", "datetime"]

        
        df.columns = df.columns.str.strip()

        
        df["email"] = (
            df["email"]
            .astype(str)
            .str.strip()
            .str.lower()
        )

        print(df.head())

        
        student_data = df[df["email"] == email]

        print(student_data)

        if student_data.empty:

            return jsonify({
                "status": "error",
                "message": "No attendance found"
            }), 404

        
        student_data["datetime"] = (
            student_data["datetime"]
            .astype(str)
        )

        
        records = student_data.to_dict(orient="records")

        return jsonify({
            "status": "success",
            "attendance": records
        }), 200

    except Exception as e:

        print(e)

        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500