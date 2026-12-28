"""Pydantic models shared across the API."""

from __future__ import annotations

from datetime import date, datetime, time
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, field_validator

UserRole = Literal["student", "teacher", "admin"]
ExamType = Literal["TEF", "TCF"]
ReservationTopic = Literal["Listening", "Speaking", "Reading", "Writing"]


class Profile(BaseModel):
    """A row from public.profiles (PROJECT_SPEC §3, §9)."""

    id: str
    role: UserRole
    full_name: Optional[str] = None
    phone: Optional[str] = None
    wechat: Optional[str] = None
    email: Optional[str] = None
    access_expires_at: Optional[datetime] = None
    is_active: bool = True
    is_guaranteed: bool = False
    created_at: Optional[datetime] = None


class CurrentUser(BaseModel):
    """The authenticated identity exposed to handlers: verified claims + profile.

    `id`/`email` come from the verified JWT; `role` and the rest come from the
    profile row. Handlers should trust THIS, never client-supplied fields (§6).
    """

    id: str
    email: Optional[str] = None
    role: UserRole
    profile: Profile


class ReservationCreate(BaseModel):
    """Client payload for POST /reservations.

    Extra fields are ignored on purpose: PROJECT_SPEC §6 says the client sends
    only slot_id, topic, and Friday-only exam_type. Nothing else is trusted.
    """

    model_config = ConfigDict(extra="ignore")

    slot_id: str
    topic: ReservationTopic
    exam_type: Optional[ExamType] = None


class RegisterCreate(BaseModel):
    """Payload for server-side user registration.

    The backend creates a confirmed Supabase Auth user with the service role so
    signup does not depend on confirmation email delivery.
    """

    model_config = ConfigDict(extra="ignore")

    email: str
    password: str
    full_name: str
    phone: str
    wechat: str
    preferred_name: Optional[str] = None

    @field_validator("email", "full_name", "phone", "wechat")
    @classmethod
    def require_trimmed_value(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Field is required")
        return value

    @field_validator("preferred_name")
    @classmethod
    def normalize_preferred_name(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        value = value.strip()
        return value or None

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()

    @field_validator("password")
    @classmethod
    def require_strong_enough_password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters")
        return value


class CourseCreate(BaseModel):
    """Payload for POST /admin/courses.

    `course_type` is the free-text label shown in the dropdown (e.g. "A1",
    "一期"); the exam/course-type pairing rule is enforced server-side in
    app.courses.validate_course_type_for_exam.
    """

    model_config = ConfigDict(extra="ignore")

    exam_type: ExamType
    course_type: str
    start_date: date
    teacher_id: Optional[str] = None

    @field_validator("course_type")
    @classmethod
    def require_course_type(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Course type is required")
        return value


class CourseOut(BaseModel):
    id: str
    name: str
    zoom_link: Optional[str] = None
    drive_link: Optional[str] = None


class CourseTeacherOut(BaseModel):
    id: str
    full_name: Optional[str] = None


class CourseTeachersOut(BaseModel):
    """Both teacher slots on a course; either is None if unassigned."""

    teacher: Optional[CourseTeacherOut] = None
    co_teacher: Optional[CourseTeacherOut] = None


class AssignTeacherRequest(BaseModel):
    """Payload for POST /admin/courses/{course_id}/teacher.

    Which column (teacher_id vs co_teacher_id) this fills is decided
    server-side by app.courses.assign_next_teacher_slot, based on which slot
    is currently empty.
    """

    model_config = ConfigDict(extra="ignore")

    teacher_id: str


class CourseStudentOut(BaseModel):
    id: str
    full_name: Optional[str] = None
    preferred_name: Optional[str] = None
    email: Optional[str] = None
    is_guaranteed: bool = False


class EnrollStudentRequest(BaseModel):
    """Payload for POST /admin/courses/{course_id}/students."""

    model_config = ConfigDict(extra="ignore")

    student_id: str


class SetStudentGuaranteeRequest(BaseModel):
    """Payload for PATCH /admin/students/{student_id}."""

    model_config = ConfigDict(extra="ignore")

    is_guaranteed: bool


class SetCourseZoomLinkRequest(BaseModel):
    """Payload for PATCH /admin/courses/{course_id}/zoom-link."""

    model_config = ConfigDict(extra="ignore")

    zoom_link: str


class CourseMaterialOut(BaseModel):
    id: str
    course_id: str
    title: str
    uploaded_by: Optional[str] = None
    uploaded_at: datetime
    download_url: Optional[str] = None


class SetCourseDriveLinkRequest(BaseModel):
    """Payload for PATCH /admin/courses/{course_id}/drive-link."""

    model_config = ConfigDict(extra="ignore")

    drive_link: str


RecordKind = Literal["attendance", "homework"]


class CourseRecordOut(BaseModel):
    """A single attendance/homework checkbox cell: one student, one class
    session, for one course.

    `label` is the underlying table's free-text `class_num`/`homework_num`
    column (e.g. "Class 01"); `status` is its raw `status` column value
    (e.g. "Attended"/"Absent", "Submitted"/"Not submitted"); `is_checked` is
    a derived convenience (`status == the kind's "on" value`)."""

    id: str
    course_id: str
    student_id: str
    label: str
    status: str
    is_checked: bool = False
    recorded_by: Optional[str] = None
    recorded_at: datetime


class CreateCourseRecordsRequest(BaseModel):
    """Payload for POST /admin/courses/{course_id}/records.

    Bulk-creates a full grid (every enrolled student x every class session,
    1..session_count) for each requested kind."""

    model_config = ConfigDict(extra="ignore")

    kinds: list[RecordKind]
    session_count: Literal[15, 30]


class SetCourseRecordRequest(BaseModel):
    """Payload for PATCH /admin/courses/{course_id}/records/{kind}/{record_id}."""

    model_config = ConfigDict(extra="ignore")

    is_checked: bool


class ReservationOut(BaseModel):
    id: str
    slot_id: str
    student_id: str
    topic: ReservationTopic
    exam_type: ExamType
    status: Literal["active", "cancelled"]
    slot_date: date
    created_at: datetime
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    week_start: Optional[date] = None
