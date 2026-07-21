from twilio.rest import Client
from dotenv import load_dotenv
import os
from typing import Optional

load_dotenv()

client = Client(
    os.getenv("TWILIO_ACCOUNT_SID"),
    os.getenv("TWILIO_AUTH_TOKEN")
)


def send_whatsapp_msg(booking):

    try:
        message_body = f"""
New Trial Class Booking

Name:   {booking["name"]}
Phone:  {booking["phone"]}
Email:  {booking["email"]}
Age:    {booking["age"]}
Course: {booking["course"]}
"""

        message = client.messages.create(
            body=message_body,
            from_=os.getenv("TWILIO_WHATSAPP_NUMBER"),
            to=os.getenv("OWNER_WHATSAPP_NUMBER")
        )

        print("✅ Message sent!")
        # print("SID:", message.sid)

        return message.sid

    except Exception as e:
        print("❌ Twilio Error:")
        print(e)

        return None


def send_otp_whatsapp(teacher_name: str, teacher_email: str, otp: str) -> Optional[str]:

    try:
        message_body = f"""🔔 New Teacher Login Request

Teacher Name:
{teacher_name}

Email:
{teacher_email}

Verification Code:
{otp}

This code expires in 10 minutes."""

        message = client.messages.create(
            body=message_body,
            from_=os.getenv("TWILIO_WHATSAPP_NUMBER"),
            to=os.getenv("OWNER_WHATSAPP_NUMBER")
        )

        print("✅ OTP WhatsApp message sent!")

        return message.sid

    except Exception as e:
        print("❌ Twilio Error (OTP):")
        print(e)

        return None