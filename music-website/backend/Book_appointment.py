from fastapi import APIRouter
from database import bookings_collection
from schema import User_Info
from service.whatsapp_service import send_whatsapp_msg
from datetime import datetime 

router = APIRouter()


@router.post("/book_appointment")
async def book_users(data: User_Info):

    booking = data.model_dump()

    result = bookings_collection.insert_one(booking)

    # Remove MongoDB ObjectId
    booking.pop("_id", None)

    # Add string version
    booking["id"] = str(result.inserted_id)
    

    whatsapp_sid = send_whatsapp_msg(booking)

    return {
        "message": "Data inserted successfully",
        "whatsapp_sent": whatsapp_sid is not None,
        "user_data": booking
    }