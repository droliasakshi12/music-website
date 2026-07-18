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
print("Mongo DB Connected Successfully 👍👍")
    