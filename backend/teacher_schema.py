from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime

class TeacherOut(BaseModel):
    id: str
    user_id: str
    name: str
    email: str
    picture: Optional[str] = None
    role: Optional[str] = None
    phone: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = None
    specialization: list[str]
    status: str
    joining_date: Optional[datetime] = None


class TeacherApproveIn(BaseModel):
    specialization: list[str] = Field(min_length=1)


class BatchOut(BaseModel):
    id: str
    instrument: str
    batch_name: str
    course_name: str
    teacher_id: str
    teacher_name: str
    days: list[str]
    time: str
    room: Optional[str] = None
    total_classes: int
    completed_classes: int
    remaining_classes: int


class StudentOut(BaseModel):
    id: str
    batch_id: str
    name: str
    email: Optional[str] = None
    photo_url: Optional[str] = None
    attendance_status: Optional[str] = None


class SessionUpdateIn(BaseModel):
    topic_covered: Optional[str] = None
    homework: Optional[str] = None
    teacher_notes: Optional[str] = None
    status: Optional[Literal["scheduled", "completed", "cancelled", "postponed"]] = None


class AttendanceRecordIn(BaseModel):
    student_id: str
    status: Literal["present", "absent"]


class AttendanceIn(BaseModel):
    records: list[AttendanceRecordIn]


class RescheduleIn(BaseModel):
    new_date: datetime
    new_time: str


class TeacherDashboardOut(BaseModel):
    teacher_name: str
    today_date: str
    specialization: list[str]
    todays_classes_count: int
    upcoming_classes_count: int


class TeacherProfileUpdateIn(BaseModel):
    picture: Optional[str] = Field(default=None, pattern=r"^https?://")
    role: Optional[str] = None
    phone: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = Field(default=None, ge=0, le=80)


class VerifyOtpIn(BaseModel):
    teacher_id: str
    otp: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


class ResendOtpIn(BaseModel):
    teacher_id: str
