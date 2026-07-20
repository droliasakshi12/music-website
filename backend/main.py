import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from Book_appointment import router as book_appointment
from authentication.auth import router as auth_router
from gallery import router as gallery_router
from teacher import router as teacher_router
load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    book_appointment,
    prefix="/api",
)

app.include_router(
    auth_router,
    prefix="/api",
)

app.include_router(
    gallery_router,
    prefix="/api",
)

app.include_router(
    teacher_router,
    prefix="/api",
)

@app.get("/")
async def home():
    return {
        "message":"this is the api"
    }
