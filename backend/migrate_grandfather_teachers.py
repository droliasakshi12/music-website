"""Grandfather already-approved teachers into the OTP-verification flow so
they are never interrupted by an OTP screen on their next login.

Usage: python migrate_grandfather_teachers.py
"""
from datetime import datetime, timezone

from dotenv import load_dotenv

from database import teachers_collection

load_dotenv()

result = teachers_collection.update_many(
    {"status": "approved", "otp_verified": {"$ne": True}},
    {"$set": {
        "otp_verified": True,
        "verification_completed_at": datetime.now(timezone.utc),
    }},
)

print(f"Grandfathered {result.modified_count} approved teacher(s) ✅")
