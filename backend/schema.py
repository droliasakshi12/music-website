from pydantic import BaseModel , Field , EmailStr
from typing import Optional
from datetime import datetime

class GoogleLoginIn(BaseModel):
    credential : str

class AdminLoginIn(BaseModel):
    email : EmailStr
    password : str

class UserOut(BaseModel):
    id : str
    name : str
    email : str
    role : str
    picture : Optional[str] = None

class User_Info(BaseModel):
    name : str 
    phone : str 
    email : Optional[str] = None
    age : Optional[int] = None
    course : str
    message : Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)

class GalleryPhotoOut(BaseModel):
    id : str
    image_url : str
    caption : Optional[str] = None
    uploaded_at : datetime
