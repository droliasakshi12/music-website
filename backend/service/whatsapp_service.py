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