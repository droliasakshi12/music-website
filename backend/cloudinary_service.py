import os
import cloudinary
import cloudinary.uploader
from dotenv import load_dotenv

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)


def upload_file(file, folder="gallery"):
    result = cloudinary.uploader.upload(file, folder=folder, resource_type="image")
    return result["secure_url"], result["public_id"]


def delete_file(public_id):
    cloudinary.uploader.destroy(public_id)
