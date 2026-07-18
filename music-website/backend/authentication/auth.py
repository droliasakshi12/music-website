import os
from datetime import datetime, timedelta

import bcrypt
import jwt
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, Request, Response
from google.auth.transport import requests
from google.oauth2 import id_token

from database import users_collection
from schema import AdminLoginIn, GoogleLoginIn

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
# Current Logged In User
# -------------------------------
@router.get("/auth/me")
async def current_user(request: Request):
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
            status_code=404,
            detail="User Not Found"
        )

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