import os
from datetime import datetime, timedelta

import bcrypt
import jwt
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from google.auth.transport import requests
from google.oauth2 import id_token

from database import teachers_collection, users_collection
from schema import AdminLoginIn, GoogleLoginIn
from teacher_schema import TeacherApproveIn

# Load .env variables
load_dotenv()

router = APIRouter()

JWT_SECRET = os.getenv("JWT_SECRET")
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")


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
        max_age=7 * 24 * 60 * 60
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
        # First time this person has tried the teacher portal — file a request.
        teachers_collection.insert_one({
            "user_id": user["_id"],
            "specialization": [],
            "status": "pending",
            "joining_date": None,
            "requested_at": datetime.utcnow(),
            "approved_at": None,
            "approved_by": None,
        })
        teacher_status = "pending"
        users_collection.update_one(
            {"_id": user["_id"]},
            {"$set": {"role": "pending_teacher"}}
        )
        user["role"] = "pending_teacher"

    elif teacher["status"] == "rejected":
        raise HTTPException(
            status_code=403,
            detail="Your teacher request was rejected. Please contact the admin."
        )

    else:
        # Already "pending" (don't create a second request) or "approved".
        teacher_status = teacher["status"]

    token = create_token(str(user["_id"]))
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=7 * 24 * 60 * 60
    )

    return {
        "message": "Login Successful",
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user.get("role"),
        "picture": user.get("picture"),
        "teacher_status": teacher_status,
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

    if user is None or not bcrypt.checkpw(
        data.password.encode(), user["password_hash"].encode()
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_token(str(user["_id"]))
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=7 * 24 * 60 * 60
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