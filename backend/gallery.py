import json
from datetime import datetime
from io import BytesIO

from bson import ObjectId
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from PIL import Image

from authentication.auth import require_admin
from cloudinary_service import delete_file, upload_file
from cloudinary_transform import build_display_url
from database import gallery_collection

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_SIZE = 10 * 1024 * 1024
MAX_FILES = 10
ASPECT_RATIOS = {"square", "landscape", "portrait"}


def parse_object_id(id_str: str) -> ObjectId:
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=404, detail="Photo not found")


def parse_crops(crops: str | None, file_count: int) -> list[dict | None]:
    if not crops:
        return [None] * file_count

    try:
        parsed = json.loads(crops)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid crops payload")

    if not isinstance(parsed, list) or len(parsed) != file_count:
        raise HTTPException(status_code=400, detail="crops must be an array matching files length")

    return parsed


def validate_crop(crop: dict | None, filename: str) -> None:
    if crop is None:
        return

    if not isinstance(crop, dict) or crop.get("aspect_ratio") not in ASPECT_RATIOS:
        raise HTTPException(status_code=400, detail=f"Invalid crop data for {filename}")

    try:
        x, y, w, h = int(crop["x"]), int(crop["y"]), int(crop["width"]), int(crop["height"])
    except (KeyError, TypeError, ValueError):
        raise HTTPException(status_code=400, detail=f"Invalid crop data for {filename}")

    if x < 0 or y < 0 or w < 0 or h < 0:
        raise HTTPException(status_code=400, detail=f"Invalid crop data for {filename}")


@router.post("/gallery/upload", dependencies=[Depends(require_admin)])
async def upload_photos(
    files: list[UploadFile] = File(...),
    caption: str | None = Form(None),
    crops: str | None = Form(None),
):

    if len(files) > MAX_FILES:
        raise HTTPException(status_code=400, detail=f"Max {MAX_FILES} files per upload")

    crop_list = parse_crops(crops, len(files))

    contents = []
    for file, crop in zip(files, crop_list):
        if file.content_type not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {file.content_type}")

        data = await file.read()
        if len(data) > MAX_SIZE:
            raise HTTPException(status_code=400, detail=f"{file.filename} is larger than 10 MB")

        validate_crop(crop, file.filename)

        try:
            with Image.open(BytesIO(data)) as img:
                width, height = img.size
        except Exception:
            raise HTTPException(status_code=400, detail=f"{file.filename} is not a valid image file")

        contents.append((data, width, height))

    photos = []
    for (data, width, height), crop in zip(contents, crop_list):
        secure_url, public_id = upload_file(data)

        photo = {
            "image_url": secure_url,
            "public_id": public_id,
            "caption": caption,
            "uploaded_at": datetime.now(),
            "crop": crop,
            "width": width,
            "height": height,
        }

        result = gallery_collection.insert_one(photo)
        photo.pop("_id", None)
        photo["id"] = str(result.inserted_id)
        photo["display_url"] = build_display_url(secure_url, crop)
        photos.append(photo)

    return {
        "message": "Photos uploaded successfully",
        "photos": photos
    }


@router.get("/gallery")
async def get_photos(skip: int = 0, limit: int = 24):

    cursor = gallery_collection.find().sort("uploaded_at", -1).skip(skip).limit(limit)

    photos = []
    for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        doc["display_url"] = build_display_url(doc.get("image_url"), doc.get("crop"))
        photos.append(doc)

    return {
        "photos": photos,
        "count": gallery_collection.count_documents({})
    }


@router.delete("/gallery/{photo_id}", dependencies=[Depends(require_admin)])
async def delete_photo(photo_id: str):

    object_id = parse_object_id(photo_id)
    photo = gallery_collection.find_one({"_id": object_id})
    if photo is None:
        raise HTTPException(status_code=404, detail="Photo not found")

    delete_file(photo["public_id"])
    gallery_collection.delete_one({"_id": object_id})

    return {"message": "Photo deleted"}
