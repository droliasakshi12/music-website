"""Seed (or update) the single admin account from .env.

Usage: python seed_admin.py
To rotate the admin password: edit ADMIN_PASSWORD in .env and re-run.
"""
import os
import sys
from datetime import datetime, timezone

import bcrypt
from dotenv import load_dotenv

from database import users_collection

load_dotenv()
#loading all the data from the .env file 

email = os.getenv("ADMIN_EMAIL")
name = os.getenv("ADMIN_NAME")
password = os.getenv("ADMIN_PASSWORD")

if not (email and name and password):
    sys.exit("ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD must all be set in .env")
    
#hashed the password 
password_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

result = users_collection.update_one(
    {"email": email.lower(), "auth_provider": "password"},
    {
        "$set": {
            "name": name,
            "role": "admin",
            "password_hash": password_hash,
        },
        "$setOnInsert": {
            "google_sub": None,
            "picture": None,
            "created_at": datetime.now(timezone.utc),
            "last_login_at": None,
        },
    },
    upsert=True,
)

if result.upserted_id:
    print(f"Admin account created for {email.lower()} ✅")
else:
    print(f"Admin account updated for {email.lower()} ✅")
