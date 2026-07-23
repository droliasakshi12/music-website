from datetime import datetime, timedelta

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Response

from authentication.auth import (
    COOKIE_SECURE,
    OTP_LOCKOUT_MINUTES,
    OTP_MAX_ATTEMPTS,
    OTP_RESEND_COOLDOWN_SECONDS,
    create_token,
    issue_otp,
    minutes_left,
    otp_lockout_remaining_seconds,
    require_teacher,
    verify_otp_hash,
)
from database import (
    batches_collection,
    class_sessions_collection,
    otps_collection,
    students_collection,
    teachers_collection,
    users_collection,
)
from teacher_schema import (
    AttendanceIn,
    ResendOtpIn,
    RescheduleIn,
    SessionUpdateIn,
    TeacherProfileUpdateIn,
    VerifyOtpIn,
)

router = APIRouter()

def today_range() -> tuple[datetime, datetime]:
    """Midnight-to-midnight UTC range for 'today', used to tell today's
    classes apart from past/future ones."""

    now = datetime.utcnow()
    start = datetime(now.year, now.month, now.day)
    end = start + timedelta(days=1)
    return start, end

def completed_and_remaining(batch: dict) -> tuple[int, int]:
    """Completed/remaining are always computed here, never stored - this is
    what stops the counts from ever drifting out of sync with reality."""

    completed = class_sessions_collection.count_documents({
        "batch_id": batch["_id"],
        "status": "completed",
    })
    remaining = batch["total_classes"] - completed
    return completed, remaining


def parse_object_id(id_str: str) -> ObjectId:
    """Turn a URL path id into an ObjectId, or 404 (never a raw 500) if it's
    not a valid id at all."""

    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=404, detail="Not found")


def get_owned_batch(batch_id: str, teacher: dict) -> dict:
    """Fetch a batch, but only if it belongs to this teacher. Filtering by
    _id AND teacher_id in the SAME query means 'doesn't exist' and 'exists
    but isn't yours' both come back as an identical 404 - never a 403,
    which would leak that the batch exists."""

    object_id = parse_object_id(batch_id)
    batch = batches_collection.find_one({"_id": object_id, "teacher_id": teacher["_id"]})
    if batch is None:
        raise HTTPException(status_code=404, detail="Batch not found")
    return batch


def get_owned_session(session_id: str, teacher: dict) -> dict:
    """Same 404-not-403 ownership pattern as get_owned_batch, but for a
    single class session."""

    object_id = parse_object_id(session_id)
    session = class_sessions_collection.find_one({"_id": object_id, "teacher_id": teacher["_id"]})
    if session is None:
        raise HTTPException(status_code=404, detail="Class session not found")
    return session

def get_teacher_for_user(user: dict) -> dict:
    """Look up the teachers document that belongs to the logged-in user.
    Every teacher-scoped route in this file uses this helper (or filters
    directly by the id it returns) instead of ever trusting a client-supplied
    teacher id - that's what keeps one teacher from ever seeing another
    teacher's data.
    """

    teacher = teachers_collection.find_one({"user_id": user["_id"]})
    if teacher is None:
        raise HTTPException(status_code=404, detail="Teacher profile not found")
    return teacher


@router.get("/teacher/me")
async def get_my_teacher_profile(user: dict = Depends(require_teacher)):
    teacher = get_teacher_for_user(user)

    return {
        "id": str(teacher["_id"]),
        "user_id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "picture": user.get("picture"),
        "role": teacher.get("role", ""),
        "phone": teacher.get("phone", ""),
        "qualification": teacher.get("qualification", ""),
        "experience_years": teacher.get("experience_years"),
        "specialization": teacher.get("specialization", []),
        "status": teacher["status"],
        "joining_date": teacher.get("joining_date"),
    }


@router.put("/teacher/me")
async def update_my_teacher_profile(
    data: TeacherProfileUpdateIn,
    user: dict = Depends(require_teacher),
):
    teacher = get_teacher_for_user(user)

    updates = data.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    picture = updates.pop("picture", None)
    if picture is not None:
        users_collection.update_one(
            {"_id": user["_id"]},
            {"$set": {"picture": picture}},
        )

    if updates:
        teachers_collection.update_one(
            {"_id": teacher["_id"]},
            {"$set": updates},
        )

    return {"message": "Profile updated"}


@router.get("/teacher/dashboard")
async def get_dashboard(user: dict = Depends(require_teacher)):
    teacher = get_teacher_for_user(user)
    today_start, today_end = today_range()

    todays_classes_count = class_sessions_collection.count_documents({
        "teacher_id": teacher["_id"],
        "date": {"$gte": today_start, "$lt": today_end},
    })

    upcoming_classes_count = class_sessions_collection.count_documents({
        "teacher_id": teacher["_id"],
        "status": "scheduled",
        "date": {"$gte": today_end},
    })

    return {
        "teacher_name": user["name"],
        "today_date": today_start.strftime("%d %B %Y"),
        "specialization": teacher.get("specialization", []),
        "todays_classes_count": todays_classes_count,
        "upcoming_classes_count": upcoming_classes_count,
    }

@router.get("/teacher/schedule")
async def get_schedule(user: dict = Depends(require_teacher)):
    teacher = get_teacher_for_user(user)
    today_start, _ = today_range()

    # Always filtered by this teacher's own id - never a client-supplied one.
    batches = batches_collection.find({"teacher_id": teacher["_id"]})

    schedule_out = []
    for batch in batches:
        next_session = class_sessions_collection.find_one(
            {"batch_id": batch["_id"], "date": {"$gte": today_start}},
            sort=[("date", 1)],
        )
        
        if next_session is None:
            # every session for this batch is in the past - show the most
            # recent one so the card still has a status to display
            next_session = class_sessions_collection.find_one(
                {"batch_id": batch["_id"]},
                sort=[("date", -1)],
            )

        completed, remaining = completed_and_remaining(batch)

        schedule_out.append({
            "id": str(batch["_id"]),
            "batch_name": batch["batch_name"],
            "course_name": batch["course_name"],
            "instrument": batch["instrument"],
            "days": batch["days"],
            "time": batch["time"],
            "room": batch.get("room"),
            "teacher_name": user["name"],
            "total_classes": batch["total_classes"],
            "completed_classes": completed,
            "remaining_classes": remaining,
            "next_session": None if next_session is None else {
                "id": str(next_session["_id"]),
                "date": next_session["date"],
                "status": next_session["status"],
            },
        })

    return {"batches": schedule_out}

@router.get("/teacher/batches/{batch_id}")
async def get_batch_detail(batch_id: str, user: dict = Depends(require_teacher)):
    teacher = get_teacher_for_user(user)
    batch = get_owned_batch(batch_id, teacher)

    students = list(students_collection.find({"batch_id": batch["_id"]}))

    today_start, today_end = today_range()
    current_session = class_sessions_collection.find_one({
        "batch_id": batch["_id"],
        "date": {"$gte": today_start, "$lt": today_end},
    })
    
    if current_session is None:
        # nothing scheduled today - show the next upcoming one instead
        current_session = class_sessions_collection.find_one(
            {"batch_id": batch["_id"], "date": {"$gte": today_end}},
            sort=[("date", 1)],
        )

    completed, remaining = completed_and_remaining(batch)

    attendance_by_student = {}
    if current_session:
        for record in current_session.get("attendance", []):
            attendance_by_student[str(record["student_id"])] = record["status"]

    students_out = [
        {
            "id": str(student["_id"]),
            "batch_id": str(student["batch_id"]),
            "name": student["name"],
            "email": student.get("email"),
            "photo_url": student.get("photo_url"),
            "attendance_status": attendance_by_student.get(str(student["_id"])),
        }
        for student in students
    ]

    return {
        "id": str(batch["_id"]),
        "instrument": batch["instrument"],
        "batch_name": batch["batch_name"],
        "course_name": batch["course_name"],
        "teacher_id": str(teacher["_id"]),
        "teacher_name": user["name"],
        "days": batch["days"],
        "time": batch["time"],
        "room": batch.get("room"),
        "total_classes": batch["total_classes"],
        "completed_classes": completed,
        "remaining_classes": remaining,
        "students": students_out,
        "current_session": None if current_session is None else {
            "id": str(current_session["_id"]),
            "date": current_session["date"],
            "time": current_session["time"],
            "topic_covered": current_session.get("topic_covered"),
            "homework": current_session.get("homework"),
            "teacher_notes": current_session.get("teacher_notes"),
            "status": current_session["status"],
        },
    }


@router.get("/teacher/batches/{batch_id}/history")
async def get_batch_history(batch_id: str, user: dict = Depends(require_teacher)):
    teacher = get_teacher_for_user(user)
    batch = get_owned_batch(batch_id, teacher)

    sessions = class_sessions_collection.find(
        {"batch_id": batch["_id"], "status": {"$ne": "scheduled"}}
    ).sort("date", -1)

    history_out = []
    for session in sessions:
        attendance = session.get("attendance", [])
        present_count = sum(1 for record in attendance if record["status"] == "present")
        absent_count = sum(1 for record in attendance if record["status"] == "absent")

        history_out.append({
            "id": str(session["_id"]),
            "date": session["date"],
            "status": session["status"],
            "topic_covered": session.get("topic_covered"),
            "homework": session.get("homework"),
            "teacher_notes": session.get("teacher_notes"),
            "present_count": present_count,
            "absent_count": absent_count,
        })

    return {"history": history_out}


@router.post("/teacher/sessions/{session_id}/attendance")
async def save_attendance(
    session_id: str,
    data: AttendanceIn,
    user: dict = Depends(require_teacher),
):
    teacher = get_teacher_for_user(user)
    session = get_owned_session(session_id, teacher)

    batch_student_ids = {
        str(student["_id"])
        for student in students_collection.find({"batch_id": session["batch_id"]})
    }
    submitted_ids = {record.student_id for record in data.records}

    # Validate BEFORE writing anything - a partial save (e.g. only some
    # students recorded) would be worse than rejecting the whole request.
    if submitted_ids != batch_student_ids:
        raise HTTPException(
            status_code=400,
            detail="Attendance must include exactly every student in this batch, no more and no less",
        )

    attendance = [
        {"student_id": ObjectId(record.student_id), "status": record.status}
        for record in data.records
    ]

    class_sessions_collection.update_one(
        {"_id": session["_id"]},
        {"$set": {"attendance": attendance, "updated_at": datetime.utcnow()}},
    )

    return {"message": "Attendance saved", "session_id": session_id}


@router.put("/teacher/sessions/{session_id}")
async def update_session(
    session_id: str,
    data: SessionUpdateIn,
    user: dict = Depends(require_teacher),
):
    teacher = get_teacher_for_user(user)
    session = get_owned_session(session_id, teacher)

    # exclude_unset=True -> only touch fields the teacher actually sent,
    # so a request that only includes "status" doesn't blank out the topic/
    # homework/notes that were already saved.
    updates = data.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    # NOTE: completed_classes/remaining_classes are never stored or
    # incremented here - they're always computed fresh from class_sessions
    # status counts (see completed_and_remaining above), so simply saving
    # the new status is the entire "class package logic" update.
    updates["updated_at"] = datetime.utcnow()

    class_sessions_collection.update_one(
        {"_id": session["_id"]},
        {"$set": updates},
    )

    return {"message": "Class session updated", "session_id": session_id}


@router.post("/teacher/sessions/{session_id}/reschedule")
async def reschedule_session(
    session_id: str,
    data: RescheduleIn,
    user: dict = Depends(require_teacher),
):
    teacher = get_teacher_for_user(user)
    session = get_owned_session(session_id, teacher)

    if session["status"] not in ("postponed", "cancelled"):
        raise HTTPException(
            status_code=409,
            detail="Only a postponed or cancelled class can be rescheduled",
        )

    now = datetime.utcnow()

    new_session = {
        "batch_id": session["batch_id"],
        "teacher_id": session["teacher_id"],
        "date": data.new_date,
        "time": data.new_time,
        "topic_covered": None,
        "homework": None,
        "teacher_notes": None,
        "status": "scheduled",
        "attendance": [],
        "rescheduled_from": session["_id"],
        "rescheduled_to": None,
        "created_at": now,
        "updated_at": now,
    }

    # Insert the new session FIRST and capture its id, THEN point the
    # original at it - so the original never ends up linking to a session
    # that doesn't exist yet if anything goes wrong in between.
    result = class_sessions_collection.insert_one(new_session)
    new_session_id = result.inserted_id

    class_sessions_collection.update_one(
        {"_id": session["_id"]},
        {"$set": {
            "status": "postponed",
            "rescheduled_to": new_session_id,
            "updated_at": now,
        }},
    )

    return {
        "message": "Class rescheduled",
        "original_session_id": session_id,
        "new_session_id": str(new_session_id),
    }


# -------------------------------
# Teacher OTP verification (pre-session — teacher_id comes from the
# request body since no cookie/JWT exists yet at this point)
# -------------------------------
@router.post("/teacher/verify-otp")
async def verify_teacher_otp(data: VerifyOtpIn, response: Response):
    teacher = teachers_collection.find_one({"_id": parse_object_id(data.teacher_id)})
    if teacher is None:
        raise HTTPException(status_code=404, detail="Teacher not found")

    remaining = otp_lockout_remaining_seconds(teacher)
    if remaining > 0:
        return {
            "verified": False,
            "message": f"Too many failed attempts. Please try again in {minutes_left(remaining)} minute(s).",
        }

    otp_doc = otps_collection.find_one(
        {"teacher_id": teacher["_id"], "verified": False},
        sort=[("created_at", -1)],
    )

    if otp_doc is None or otp_doc["expires_at"] < datetime.utcnow():
        return {"verified": False, "message": "Verification code has expired. Please request a new one."}

    if otp_doc["attempts"] >= OTP_MAX_ATTEMPTS:
        teachers_collection.update_one(
            {"_id": teacher["_id"]},
            {"$set": {"otp_locked_until": datetime.utcnow() + timedelta(minutes=OTP_LOCKOUT_MINUTES)}},
        )
        return {
            "verified": False,
            "message": f"Too many attempts. Please try again in {OTP_LOCKOUT_MINUTES} minutes.",
        }

    if not verify_otp_hash(data.otp, otp_doc["otp_hash"]):
        otps_collection.update_one(
            {"_id": otp_doc["_id"]},
            {"$inc": {"attempts": 1}},
        )
        attempts_used = otp_doc["attempts"] + 1
        print(f"Failed OTP attempt for teacher {teacher['_id']}")

        if attempts_used >= OTP_MAX_ATTEMPTS:
            teachers_collection.update_one(
                {"_id": teacher["_id"]},
                {"$set": {"otp_locked_until": datetime.utcnow() + timedelta(minutes=OTP_LOCKOUT_MINUTES)}},
            )
            return {
                "verified": False,
                "message": f"Too many failed attempts. Please try again in {OTP_LOCKOUT_MINUTES} minutes.",
            }

        return {"verified": False, "message": "Invalid verification code"}

    now = datetime.utcnow()

    # Correct OTP = full approval.
    teachers_collection.update_one(
        {"_id": teacher["_id"]},
        {"$set": {
            "status": "approved",
            "otp_verified": True,
            "verification_completed_at": now,
            "last_login": now,
            "approved_at": now,
            "otp_locked_until": None,
        }},
    )
    otps_collection.update_one(
        {"_id": otp_doc["_id"]},
        {"$set": {"verified": True}},
    )
    users_collection.update_one(
        {"_id": teacher["user_id"]},
        {"$set": {"role": "teacher"}},
    )
    user = users_collection.find_one({"_id": teacher["user_id"]})

    token = create_token(str(user["_id"]))
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=7 * 24 * 60 * 60,
        secure=COOKIE_SECURE,
        samesite="lax",
    )

    print(f"Teacher {teacher['_id']} verified and approved via OTP")

    return {
        "verified": True,
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user.get("role"),
        "picture": user.get("picture"),
    }


@router.post("/teacher/resend-otp")
async def resend_teacher_otp(data: ResendOtpIn):
    teacher = teachers_collection.find_one({"_id": parse_object_id(data.teacher_id)})
    if teacher is None:
        raise HTTPException(status_code=404, detail="Teacher not found")

    if teacher.get("otp_verified"):
        raise HTTPException(status_code=400, detail="This account is already verified")

    remaining = otp_lockout_remaining_seconds(teacher)
    if remaining > 0:
        raise HTTPException(
            status_code=429,
            detail=f"Too many failed attempts. Please try again in {minutes_left(remaining)} minute(s).",
        )

    latest = otps_collection.find_one(
        {"teacher_id": teacher["_id"]},
        sort=[("created_at", -1)],
    )
    if latest and (datetime.utcnow() - latest["created_at"]).total_seconds() < OTP_RESEND_COOLDOWN_SECONDS:
        raise HTTPException(status_code=429, detail="Please wait before requesting another code")

    # issue_otp() invalidates any previous unverified OTP before creating
    # the new one, so there is always at most one active OTP per teacher.
    user = users_collection.find_one({"_id": teacher["user_id"]})
    issue_otp(teacher, user["name"], user["email"])

    print(f"OTP resent for teacher {teacher['_id']}")

    return {"message": "A new verification code has been sent to the administrator."}

