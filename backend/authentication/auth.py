import os
import secrets
from datetime import datetime, timedelta

import bcrypt
import jwt
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from google.auth.transport import requests
from google.oauth2 import id_token

from database import otps_collection, teachers_collection, users_collection
from schema import AdminLoginIn, GoogleLoginIn
from service.whatsapp_service import send_otp_whatsapp
from teacher_schema import TeacherApproveIn

# Load .env variables
load_dotenv()

router = APIRouter()

JWT_SECRET = os.getenv("JWT_SECRET")
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "true").lower() == "true"

OTP_TTL_MINUTES = 10
OTP_MAX_ATTEMPTS = 3
OTP_LOCKOUT_MINUTES = 30
OTP_RESEND_COOLDOWN_SECONDS = 60

LOGIN_MAX_ATTEMPTS = 3
LOGIN_LOCKOUT_MINUTES = 30


# -------------------------------
# Create JWT Token
# -------------------------------
def create_token(user_id):

    payload = {
        "user_id": user_id,
        "exp": datetime.utcnow() + timedelta(days=7)
    }

    token = jwt.encode(
        payload,
        JWT_SECRET,
        algorithm="HS256"
    )

    return token


# -------------------------------
# Teacher OTP helpers
# -------------------------------
def generate_otp() -> str:
    """Cryptographically secure 6-digit numeric code, zero-padded."""
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_otp(otp: str) -> str:
    return bcrypt.hashpw(otp.encode(), bcrypt.gensalt()).decode()


def verify_otp_hash(otp: str, otp_hash: str) -> bool:
    return bcrypt.checkpw(otp.encode(), otp_hash.encode())


def issue_otp(teacher: dict, name: str, email: str) -> None:
    """Generate, hash, store a fresh OTP for this teacher and WhatsApp it
    to the admin. Called on first-time signup, on every login retry while
    still pending, and on resend - invalidating any previous unverified OTP
    first so there is always at most one active OTP per teacher."""

    otps_collection.update_many(
        {"teacher_id": teacher["_id"], "verified": False},
        {"$set": {"expires_at": datetime.utcnow()}},
    )

    otp = generate_otp()
    now = datetime.utcnow()

    otps_collection.insert_one({
        "teacher_id": teacher["_id"],
        "otp_hash": hash_otp(otp),
        "expires_at": now + timedelta(minutes=OTP_TTL_MINUTES),
        "verified": False,
        "attempts": 0,
        "created_at": now,
    })

    send_otp_whatsapp(name, email, otp)
    print(f"OTP issued for teacher {teacher['_id']} ({email})")


def otp_lockout_remaining_seconds(teacher: dict) -> int:
    """0 if this teacher isn't locked out, otherwise how many seconds are
    left before they can request/verify another OTP."""

    locked_until = teacher.get("otp_locked_until")
    if not locked_until:
        return 0
    return max(0, int((locked_until - datetime.utcnow()).total_seconds()))


def minutes_left(remaining_seconds: int) -> int:
    return max(1, (remaining_seconds + 59) // 60)


# -------------------------------
# Google Login
# -------------------------------
@router.post("/auth/google")
async def google_login(data: GoogleLoginIn, response: Response):
    # Verify Google Token
    try:
        google_user = id_token.verify_oauth2_token(
            data.credential,
            requests.Request(),
            GOOGLE_CLIENT_ID
        )

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid Google Login"
        )
    # Get user details from Google
    email = google_user["email"]
    name  = google_user["name"]
    picture = google_user.get("picture")

    # Check if user already exists
    user = users_collection.find_one({
        "email": email
    })

    # If user does not exist
    if user is None:
        result = users_collection.insert_one({
            "name": name,
            "email": email,
            "picture": picture,
            "created_at": datetime.utcnow()
        })

        user = users_collection.find_one({
            "_id": result.inserted_id
        })

    # Create JWT Token
    token = create_token(str(user["_id"]))
    # Save Token in Cookie
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=7 * 24 * 60 * 60,
        secure=COOKIE_SECURE,
        samesite="lax",
    )

    return {
        "message": "Login Successful",
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user.get("role"),
        "picture": user.get("picture")
    }


# -------------------------------
# Teacher Google Login (kept separate from /auth/google so the normal
# student/general login path is never touched by teacher-approval logic)
# -------------------------------
@router.post("/auth/google/teacher")
async def google_login_teacher(data: GoogleLoginIn, response: Response):
    try:
        google_user = id_token.verify_oauth2_token(
            data.credential,
            requests.Request(),
            GOOGLE_CLIENT_ID
        )
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid Google Login"
        )

    email = google_user["email"]
    name = google_user["name"]
    picture = google_user.get("picture")

    user = users_collection.find_one({"email": email})

    if user is None:
        result = users_collection.insert_one({
            "name": name,
            "email": email,
            "picture": picture,
            "created_at": datetime.utcnow()
        })
        user = users_collection.find_one({"_id": result.inserted_id})

    if user.get("role") == "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin accounts cannot sign in as a teacher"
        )

    teacher = teachers_collection.find_one({"user_id": user["_id"]})

    if teacher is None:
        # First time this person has tried the teacher portal — file a
        # request and require OTP verification before any session is issued.
        result = teachers_collection.insert_one({
            "user_id": user["_id"],
            "specialization": [],
            "status": "pending",
            "otp_verified": False,
            "verification_completed_at": None,
            "last_login": None,
            "joining_date": None,
            "requested_at": datetime.utcnow(),
            "approved_at": None,
            "approved_by": None,
        })
        teacher = teachers_collection.find_one({"_id": result.inserted_id})
        users_collection.update_one(
            {"_id": user["_id"]},
            {"$set": {"role": "pending_teacher"}}
        )

        issue_otp(teacher, name, email)

        return {
            "login_completed": False,
            "otp_required": True,
            "teacher_id": str(teacher["_id"]),
        }

    if teacher["status"] == "rejected":
        raise HTTPException(
            status_code=403,
            detail="Your teacher request was rejected. Please contact the admin."
        )

    if teacher["status"] == "approved" and teacher.get("otp_verified"):
        # Fully verified teacher — log in immediately, no OTP.
        teachers_collection.update_one(
            {"_id": teacher["_id"]},
            {"$set": {"last_login": datetime.utcnow()}}
        )

        token = create_token(str(user["_id"]))
        response.set_cookie(
            key="token",
            value=token,
            httponly=True,
            max_age=7 * 24 * 60 * 60,
            secure=COOKIE_SECURE,
            samesite="lax",
        )

        return {
            "login_completed": True,
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "role": user.get("role"),
            "picture": user.get("picture"),
            "teacher_status": teacher["status"],
        }

    # Not yet verified (status == "pending", otp_verified == False) — re-issue
    # an OTP rather than leaving them stuck if they retry "Continue with
    # Google". No cookie is set here: no JWT before OTP verification.
    remaining = otp_lockout_remaining_seconds(teacher)
    if remaining > 0:
        raise HTTPException(
            status_code=429,
            detail=f"Too many failed attempts. Please try again in {minutes_left(remaining)} minute(s).",
        )

    issue_otp(teacher, name, email)

    return {
        "login_completed": False,
        "otp_required": True,
        "teacher_id": str(teacher["_id"]),
    }


# -------------------------------
# Admin Login (email + password)
# -------------------------------
@router.post("/auth/admin-login")
async def admin_login(data: AdminLoginIn, response: Response):
    user = users_collection.find_one({
        "email": data.email.lower(),
        "auth_provider": "password"
    })

    if user is not None:
        locked_until = user.get("login_locked_until")
        if locked_until and locked_until > datetime.utcnow():
            remaining = int((locked_until - datetime.utcnow()).total_seconds())
            raise HTTPException(
                status_code=429,
                detail=f"Too many failed attempts. Please try again in {minutes_left(remaining)} minute(s).",
            )

    if user is None or not bcrypt.checkpw(
        data.password.encode(), user["password_hash"].encode()
    ):
        if user is not None:
            attempts = user.get("login_attempts", 0) + 1
            update = {"login_attempts": attempts}
            if attempts >= LOGIN_MAX_ATTEMPTS:
                update["login_attempts"] = 0
                update["login_locked_until"] = datetime.utcnow() + timedelta(minutes=LOGIN_LOCKOUT_MINUTES)
            users_collection.update_one({"_id": user["_id"]}, {"$set": update})

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"login_attempts": 0, "login_locked_until": None}},
    )

    token = create_token(str(user["_id"]))
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=7 * 24 * 60 * 60,
        secure=COOKIE_SECURE,
        samesite="lax",
    )

    return {
        "message": "Login Successful",
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user.get("role"),
        "picture": user.get("picture")
    }


# -------------------------------
# Reusable auth dependencies
# -------------------------------
def get_current_user(request: Request) -> dict:
    """Read the 'token' cookie, validate it, and return the logged-in user's
    Mongo document. Raises 401 if there's no valid session."""

    token = request.cookies.get("token")
    if token is None:
        raise HTTPException(
            status_code=401,
            detail="Please Login"
        )
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=["HS256"]
        )
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid Token"
        )

    user = users_collection.find_one({
        "_id": ObjectId(payload["user_id"])
    })

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User Not Found"
        )

    return user


def require_role(*roles: str):
    """Dependency factory: only lets the request through if the logged-in
    user's role is one of `roles`, otherwise raises 403."""

    def dependency(user: dict = Depends(get_current_user)) -> dict:
        if user.get("role") not in roles:
            raise HTTPException(
                status_code=403,
                detail="You are not allowed to do this"
            )
        return user

    return dependency


require_teacher = require_role("teacher")
require_admin = require_role("admin")


# -------------------------------
# Current Logged In User
# -------------------------------
@router.get("/auth/me")
async def current_user(user: dict = Depends(get_current_user)):
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user.get("role"),
        "picture": user.get("picture")
    }

# -------------------------------
# Logout
# -------------------------------
@router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("token")
    return {
        "message": "Logged Out Successfully"
    }


# -------------------------------
# Admin: Teacher approval (minimal actions only — see spec 06.teacher-portal.md §5.2)
# -------------------------------
def _teacher_or_404(teacher_id: str) -> dict:
    try:
        object_id = ObjectId(teacher_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Teacher request not found")

    teacher = teachers_collection.find_one({"_id": object_id})
    if teacher is None:
        raise HTTPException(status_code=404, detail="Teacher request not found")

    return teacher


@router.get("/admin/teacher-requests")
async def list_teacher_requests(admin: dict = Depends(require_admin)):
    pending_teachers = teachers_collection.find({"status": "pending"})

    requests_out = []
    for teacher in pending_teachers:
        applicant = users_collection.find_one({"_id": teacher["user_id"]})
        if applicant is None:
            continue

        requests_out.append({
            "id": str(teacher["_id"]),
            "user_id": str(teacher["user_id"]),
            "name": applicant["name"],
            "email": applicant["email"],
            "picture": applicant.get("picture"),
            "specialization": teacher.get("specialization", []),
            "status": teacher["status"],
            "requested_at": teacher.get("requested_at"),
        })

    return {"teacher_requests": requests_out}


@router.post("/admin/teacher-requests/{teacher_id}/approve")
async def approve_teacher_request(
    teacher_id: str,
    data: TeacherApproveIn,
    admin: dict = Depends(require_admin),
):
    teacher = _teacher_or_404(teacher_id)
    now = datetime.utcnow()

    teachers_collection.update_one(
        {"_id": teacher["_id"]},
        {"$set": {
            "status": "approved",
            "specialization": data.specialization,
            "joining_date": now,
            "approved_at": now,
            "approved_by": admin["_id"],
        }}
    )

    users_collection.update_one(
        {"_id": teacher["user_id"]},
        {"$set": {"role": "teacher"}}
    )

    return {"message": "Teacher approved", "teacher_id": teacher_id}


@router.post("/admin/teacher-requests/{teacher_id}/reject")
async def reject_teacher_request(
    teacher_id: str,
    admin: dict = Depends(require_admin),
):
    teacher = _teacher_or_404(teacher_id)

    teachers_collection.update_one(
        {"_id": teacher["_id"]},
        {"$set": {"status": "rejected"}}
    )

    return {"message": "Teacher request rejected", "teacher_id": teacher_id}