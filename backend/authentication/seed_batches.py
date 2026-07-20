"""Create two test teachers (already approved) with batches, students, and
class sessions, so the Teacher Portal has real data to click through and test
against - especially the "one teacher can never see another teacher's data"
rule, which needs at least two teachers to test at all.

This lives next to seed_admin.py because it's the one existing seed-script
precedent in this codebase, and both scripts deal with auth/role data.

Usage: python -m authentication.seed_batches   (run from backend/, so the
`database` module is importable - same requirement as seed_admin.py)
Safe to re-run - it upserts teachers/batches/students by name instead of
inserting duplicates every time. Class sessions are only created the first
time a batch is seeded (see NOTE below).
"""
from datetime import datetime, timedelta

from database import (
    batches_collection,
    class_sessions_collection,
    students_collection,
    teachers_collection,
    users_collection,
)

TEACHERS = [
    {
        "name": "Rahul Sharma",
        "email": "rahul.sharma.teacher@fifthnote.test",
        "specialization": ["Piano", "Keyboard"],
        "batches": [
            {
                "batch_name": "Batch A",
                "course_name": "Piano Beginner",
                "instrument": "Piano",
                "days": ["Monday", "Wednesday"],
                "time": "5:00 PM",
                "room": "Room 1",
                "total_classes": 8,
                "students": ["Aarav", "Meera", "Rohan", "Priya"],
            },
        ],
    },
    {
        "name": "Ananya Verma",
        "email": "ananya.verma.teacher@fifthnote.test",
        "specialization": ["Guitar", "Ukulele"],
        "batches": [
            {
                "batch_name": "Batch B",
                "course_name": "Guitar Beginner",
                "instrument": "Guitar",
                "days": ["Tuesday", "Thursday"],
                "time": "6:00 PM",
                "room": "Room 2",
                "total_classes": 8,
                "students": ["Kabir", "Ishita"],
            },
        ],
    },
]


def upsert_teacher(teacher_data):
    now = datetime.utcnow()

    users_collection.update_one(
        {"email": teacher_data["email"]},
        {
            "$set": {"name": teacher_data["name"], "role": "teacher"},
            "$setOnInsert": {"picture": None, "created_at": now},
        },
        upsert=True,
    )
    user = users_collection.find_one({"email": teacher_data["email"]})

    teachers_collection.update_one(
        {"user_id": user["_id"]},
        {
            "$set": {
                "specialization": teacher_data["specialization"],
                "status": "approved",
            },
            "$setOnInsert": {
                "joining_date": now,
                "requested_at": now,
                "approved_at": now,
                "approved_by": None,
            },
        },
        upsert=True,
    )
    teacher = teachers_collection.find_one({"user_id": user["_id"]})

    return teacher


def upsert_batch(teacher, batch_data):
    batches_collection.update_one(
        {"teacher_id": teacher["_id"], "batch_name": batch_data["batch_name"]},
        {
            "$set": {
                "instrument": batch_data["instrument"],
                "course_name": batch_data["course_name"],
                "days": batch_data["days"],
                "time": batch_data["time"],
                "room": batch_data["room"],
                "total_classes": batch_data["total_classes"],
            },
            "$setOnInsert": {"created_at": datetime.utcnow()},
        },
        upsert=True,
    )
    batch = batches_collection.find_one({
        "teacher_id": teacher["_id"],
        "batch_name": batch_data["batch_name"],
    })

    return batch


def upsert_students(batch, student_names):
    student_ids = []
    for name in student_names:
        students_collection.update_one(
            {"batch_id": batch["_id"], "name": name},
            {"$setOnInsert": {
                "email": None,
                "photo_url": None,
                "created_at": datetime.utcnow(),
            }},
            upsert=True,
        )
        student = students_collection.find_one({"batch_id": batch["_id"], "name": name})
        student_ids.append(student["_id"])

    return student_ids


def seed_sessions(teacher, batch, student_ids):
    # NOTE: only seed sessions the first time - if this batch already has
    # any sessions, leave them alone so re-running the script never
    # duplicates or resets progress you made while testing.
    if class_sessions_collection.count_documents({"batch_id": batch["_id"]}) > 0:
        return 0

    today = datetime.utcnow()
    present_attendance = [{"student_id": sid, "status": "present"} for sid in student_ids]

    sessions = [
        {
            "batch_id": batch["_id"],
            "teacher_id": teacher["_id"],
            "date": today - timedelta(days=14),
            "time": batch["time"],
            "topic_covered": "Introduction to Chords",
            "homework": "Practice C Major Scale",
            "teacher_notes": "Students understood basic chords.",
            "status": "completed",
            "attendance": present_attendance,
            "rescheduled_from": None,
            "rescheduled_to": None,
            "created_at": today,
            "updated_at": today,
        },
        {
            "batch_id": batch["_id"],
            "teacher_id": teacher["_id"],
            "date": today - timedelta(days=7),
            "time": batch["time"],
            "topic_covered": "Scales and Finger Exercises",
            "homework": "Practice scales daily",
            "teacher_notes": "Good progress overall.",
            "status": "completed",
            "attendance": present_attendance,
            "rescheduled_from": None,
            "rescheduled_to": None,
            "created_at": today,
            "updated_at": today,
        },
        {
            "batch_id": batch["_id"],
            "teacher_id": teacher["_id"],
            "date": today - timedelta(days=3),
            "time": batch["time"],
            "topic_covered": None,
            "homework": None,
            "teacher_notes": "Teacher was unavailable.",
            "status": "postponed",
            "attendance": [],
            "rescheduled_from": None,
            "rescheduled_to": None,
            "created_at": today,
            "updated_at": today,
        },
        {
            "batch_id": batch["_id"],
            "teacher_id": teacher["_id"],
            "date": today,
            "time": batch["time"],
            "topic_covered": None,
            "homework": None,
            "teacher_notes": None,
            "status": "scheduled",
            "attendance": [],
            "rescheduled_from": None,
            "rescheduled_to": None,
            "created_at": today,
            "updated_at": today,
        },
        {
            "batch_id": batch["_id"],
            "teacher_id": teacher["_id"],
            "date": today + timedelta(days=7),
            "time": batch["time"],
            "topic_covered": None,
            "homework": None,
            "teacher_notes": None,
            "status": "scheduled",
            "attendance": [],
            "rescheduled_from": None,
            "rescheduled_to": None,
            "created_at": today,
            "updated_at": today,
        },
    ]

    class_sessions_collection.insert_many(sessions)
    return len(sessions)


for teacher_data in TEACHERS:
    teacher = upsert_teacher(teacher_data)
    print(f"Teacher ready: {teacher_data['name']} <{teacher_data['email']}> ✅")

    for batch_data in teacher_data["batches"]:
        batch = upsert_batch(teacher, batch_data)
        student_ids = upsert_students(batch, batch_data["students"])
        sessions_created = seed_sessions(teacher, batch, student_ids)

        note = " (sessions already existed, left untouched)" if sessions_created == 0 else ""
        print(
            f"  Batch '{batch_data['batch_name']}' ({batch_data['course_name']}): "
            f"{len(student_ids)} students, {sessions_created} sessions created{note}"
        )
