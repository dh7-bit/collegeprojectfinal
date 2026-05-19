from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

# 🔥 Mongo URI from .env
MONGO_URI = os.getenv("MONGOURL")

# Connect to MongoDB
client = MongoClient(MONGO_URI)

# Database
db = client["attedance_system"]

# Collections
users_collection = db["users"]