import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
from Googlesign import google_bp
from flask_jwt_extended import JWTManager
from checkingadmin import admin_bp
from gettinguserdatafromexcel import attendance_bp
from idcardverification import idverify
from livefaceverifi import liveverify
from askexceldata import chatquery
from videocapturenormal import withoutidcard
from markingattedance import livemarking
app = Flask(__name__)
app.config["JWT_SECRET_KEY"] = "super-secret-key-change-this"

# 🔥 INIT JWT MANAGER (THIS WAS MISSING)
jwt = JWTManager(app)
CORS(
    app,
    origins=["http://localhost:3001"],
    supports_credentials=True,
    methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"]
)

app.register_blueprint(google_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(attendance_bp)
app.register_blueprint(idverify)
app.register_blueprint(liveverify)
app.register_blueprint(chatquery)
app.register_blueprint(withoutidcard)
app.register_blueprint(livemarking)
if __name__ == '__main__':
    app.run(debug=True)