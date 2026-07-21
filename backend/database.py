from pymongo import MongoClient
import os 
from dotenv import load_dotenv 

load_dotenv()

client = MongoClient(os.getenv("MONGO_URI"))

db = client['fifthnote_db']
bookings_collection = db["book_appointment"]
users_collection = db["users"]
users_collection.create_index("email", unique=True)
gallery_collection = db["gallery_photos"]

teachers_collection = db["teachers"]
teachers_collection.create_index("user_id", unique=True)

otps_collection = db["otps"]
otps_collection.create_index("teacher_id")
otps_collection.create_index("expires_at", expireAfterSeconds=0)

batches_collection = db["batches"]
batches_collection.create_index("teacher_id")

students_collection = db["students"]
students_collection.create_index("batch_id")

class_sessions_collection = db["class_sessions"]
class_sessions_collection.create_index([("batch_id", 1), ("date", 1)])
class_sessions_collection.create_index("teacher_id")

print("Mongo DB Connected Successfully 👍👍")
    