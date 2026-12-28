"""Course listing/detail queries for the admin dashboard."""

from __future__ import annotations

import re
import uuid
from datetime import date
from typing import Any

from app.reservations import is_unique_violation
from app.storage import create_signed_url, remove_object, upload_object
from app.supabase_client import get_service_client

_DATE_RE = re.compile(r"\d{4}-\d{2}-\d{2}")
_MATERIALS_BUCKET = "course-materials"

# Course-type labels that are only valid for one exam type. Must stay in sync
# with the `courseTypeOptions` lists in frontend/app/i18n/translations.ts —
# this is a server-side backstop for the same rule the create-course dropdown
# already enforces by disabling the incompatible options.
# "Session 1/2/3" (一期/二期/三期) are TEF-only; disabled when TCF is selected.
_TEF_ONLY_LABELS = {"一期", "二期", "三期", "Session 1", "Session 2", "Session 3"}
# "A1"/"A2" are TCF-only; disabled when TEF is selected.
_TCF_ONLY_LABELS = {"A1", "A2"}


class CourseValidationError(Exception):
    def __init__(self, detail: str) -> None:
        super().__init__(detail)
        self.detail = detail


def validate_course_type_for_exam(exam_type: str, course_type: str) -> None:
    """Reject course-type/exam-type combinations the UI wouldn't allow either."""
    if exam_type == "TCF" and course_type in _TEF_ONLY_LABELS:
        raise CourseValidationError(f'Course type "{course_type}" is not available for TCF.')
    if exam_type == "TEF" and course_type in _TCF_ONLY_LABELS:
        raise CourseValidationError(f'Course type "{course_type}" is not available for TEF.')


def create_course(
    exam_type: str,
    course_type: str,
    start_date: date,
    teacher_id: str | None = None,
) -> dict[str, Any]:
    """Validate the exam/course-type pairing, then create the course.

    `teacher_id` is optional — the create-course form lets the teacher be
    picked later, so a null value is inserted as-is.
    """
    validate_course_type_for_exam(exam_type, course_type)

    name = f"{exam_type} {course_type} {start_date.isoformat()}"
    client = get_service_client()
    try:
        resp = client.table("courses").insert({"name": name, "teacher_id": teacher_id}).execute()
    except Exception as exc:
        if is_unique_violation(exc):
            raise CourseValidationError(
                "A course with this exact combination already exists."
            ) from exc
        raise
    rows = resp.data or []
    return rows[0] if rows else {"name": name}


def _sort_key(course: dict[str, Any]) -> str:
    # Course names embed their start date as a trailing YYYY-MM-DD token (see
    # frontend admin-dashboard/create-course-modal.tsx); sort newest first by
    # that token. Names without one (e.g. hand-entered rows) sort last.
    match = _DATE_RE.search(course.get("name") or "")
    return match.group(0) if match else ""
 

def list_all_courses() -> list[dict[str, Any]]:
    """Return every course in the database (archived or not), newest
    embedded start date first. Used by the admin dashboard, which re-queries
    this on every load (including right after login) so it always reflects
    the current state of the table."""
    client = get_service_client()
    resp = client.table("courses").select("id, name").execute()
    rows = resp.data or []
    return sorted(rows, key=_sort_key, reverse=True)


def list_courses_for_teacher(teacher_id: str) -> list[dict[str, Any]]:
    """Return non-archived courses where the user is teacher or co-teacher."""
    client = get_service_client()
    primary_resp = (
        client.table("courses")
        .select("id, name")
        .eq("archived", False)
        .eq("teacher_id", teacher_id)
        .execute()
    )
    co_resp = (
        client.table("courses")
        .select("id, name")
        .eq("archived", False)
        .eq("co_teacher_id", teacher_id)
        .execute()
    )

    by_id: dict[str, dict[str, Any]] = {}
    for row in (primary_resp.data or []) + (co_resp.data or []):
        by_id[row["id"]] = row
    return sorted(by_id.values(), key=_sort_key, reverse=True)


def list_courses_for_student(student_id: str) -> list[dict[str, Any]]:
    """Return non-archived courses the given student is enrolled in."""
    client = get_service_client()
    enrollment_resp = (
        client.table("course_enrollments")
        .select("course_id")
        .eq("student_id", student_id)
        .execute()
    )
    course_ids = [row["course_id"] for row in (enrollment_resp.data or []) if row.get("course_id")]

    courses: list[dict[str, Any]] = []
    for course_id in course_ids:
        course_resp = (
            client.table("courses")
            .select("id, name")
            .eq("id", course_id)
            .eq("archived", False)
            .limit(1)
            .execute()
        )
        rows = course_resp.data or []
        if rows:
            courses.append(rows[0])
    return sorted(courses, key=_sort_key, reverse=True)


def is_student_enrolled(course_id: str, student_id: str) -> bool:
    """Return True if the student is enrolled in the given course."""
    client = get_service_client()
    resp = (
        client.table("course_enrollments")
        .select("id")
        .eq("course_id", course_id)
        .eq("student_id", student_id)
        .limit(1)
        .execute()
    )
    return bool(resp.data)


def get_course(course_id: str) -> dict[str, Any] | None:
    """Return a single course by id, or None if it does not exist."""
    client = get_service_client()
    resp = (
        client.table("courses")
        .select("id, name, zoom_link, drive_link")
        .eq("id", course_id)
        .limit(1)
        .execute()
    )
    rows = resp.data or []
    return rows[0] if rows else None


def get_course_teacher(course_id: str) -> dict[str, Any] | None:
    """Return the profile of the teacher assigned to a course.

    None if the course does not exist or has no teacher_id assigned.
    """
    client = get_service_client()
    course_resp = (
        client.table("courses").select("teacher_id").eq("id", course_id).limit(1).execute()
    )
    course_rows = course_resp.data or []
    teacher_id = course_rows[0].get("teacher_id") if course_rows else None
    if not teacher_id:
        return None

    profile_resp = (
        client.table("profiles").select("id, full_name").eq("id", teacher_id).limit(1).execute()
    )
    profile_rows = profile_resp.data or []
    return profile_rows[0] if profile_rows else None


def _list_profiles_by_role(role: str) -> list[dict[str, Any]]:
    """Return every profile with the given role, sorted alphabetically by
    full name (profiles with no full_name sort last).

    Selects `email`/`is_guaranteed` too even though only the student list
    uses them (CourseStudentOut) — the teacher list (CourseTeacherOut)
    ignores the extra fields, and it keeps this one query shared.
    """
    client = get_service_client()
    resp = (
        client.table("profiles")
        .select("id, full_name, email, is_guaranteed")
        .eq("role", role)
        .execute()
    )
    rows = resp.data or []
    return sorted(rows, key=lambda row: (not row.get("full_name"), (row.get("full_name") or "").lower()))


def list_all_teachers() -> list[dict[str, Any]]:
    """Return every teacher profile, sorted alphabetically by full name.

    Used to populate the (optional) teacher dropdown on the create-course
    form.
    """
    return _list_profiles_by_role("teacher")


def list_all_students() -> list[dict[str, Any]]:
    """Return every student profile, sorted alphabetically by full name.

    Used to populate the "add a student" dropdown on the admin course
    detail page's manage-students popup.
    """
    return _list_profiles_by_role("student")


def get_course_teachers(course_id: str) -> dict[str, Any]:
    """Return both teacher slots for a course as {"teacher": ..., "co_teacher": ...}.

    Each value is the assigned profile ({id, full_name}) or None if that slot
    is unassigned or the course doesn't exist.
    """
    client = get_service_client()
    course_resp = (
        client.table("courses")
        .select("teacher_id, co_teacher_id")
        .eq("id", course_id)
        .limit(1)
        .execute()
    )
    course_rows = course_resp.data or []
    teacher_id = course_rows[0].get("teacher_id") if course_rows else None
    co_teacher_id = course_rows[0].get("co_teacher_id") if course_rows else None

    def _profile(profile_id: str | None) -> dict[str, Any] | None:
        if not profile_id:
            return None
        resp = (
            client.table("profiles")
            .select("id, full_name")
            .eq("id", profile_id)
            .limit(1)
            .execute()
        )
        rows = resp.data or []
        return rows[0] if rows else None

    return {"teacher": _profile(teacher_id), "co_teacher": _profile(co_teacher_id)}


def assign_next_teacher_slot(course_id: str, teacher_id: str) -> dict[str, Any]:
    """Assign `teacher_id` to whichever teacher slot on the course is still
    empty: the primary `teacher_id` column first, then `co_teacher_id`.

    This is the server-side counterpart of the admin "Add teacher" button,
    which is only shown while at least one slot is empty — the caller never
    needs to say which slot, the current state of the row decides it.
    """
    client = get_service_client()
    course_resp = (
        client.table("courses")
        .select("teacher_id, co_teacher_id")
        .eq("id", course_id)
        .limit(1)
        .execute()
    )
    course_rows = course_resp.data or []
    if not course_rows:
        raise CourseValidationError("Course not found.")

    current_teacher_id = course_rows[0].get("teacher_id")
    current_co_teacher_id = course_rows[0].get("co_teacher_id")

    if not current_teacher_id:
        column = "teacher_id"
    elif not current_co_teacher_id:
        column = "co_teacher_id"
        if teacher_id == current_teacher_id:
            raise CourseValidationError("This teacher is already assigned to this course.")
    else:
        raise CourseValidationError("This course already has two teachers assigned.")

    profile_resp = (
        client.table("profiles").select("id, role").eq("id", teacher_id).limit(1).execute()
    )
    profile_rows = profile_resp.data or []
    if not profile_rows or profile_rows[0].get("role") != "teacher":
        raise CourseValidationError("Selected profile is not a teacher.")

    update_resp = (
        client.table("courses").update({column: teacher_id}).eq("id", course_id).execute()
    )
    updated_rows = update_resp.data or []
    return updated_rows[0] if updated_rows else {"id": course_id, column: teacher_id}


_TEACHER_SLOT_COLUMNS = {"teacher": "teacher_id", "co_teacher": "co_teacher_id"}


def remove_course_teacher(course_id: str, slot: str) -> dict[str, Any]:
    """Clear one teacher slot (`slot` is "teacher" or "co_teacher") on a
    course back to null. Used by the "remove teacher" confirmation popup on
    the admin course detail page."""
    column = _TEACHER_SLOT_COLUMNS.get(slot)
    if column is None:
        raise CourseValidationError(f'Unknown teacher slot "{slot}".')

    client = get_service_client()
    update_resp = (
        client.table("courses").update({column: None}).eq("id", course_id).execute()
    )
    updated_rows = update_resp.data or []
    if not updated_rows:
        raise CourseValidationError("Course not found.")
    return updated_rows[0]


def get_course_students(course_id: str) -> list[dict[str, Any]]:
    """Return the profiles of students enrolled in a course (via course_enrollments)."""
    client = get_service_client()
    enrollment_resp = (
        client.table("course_enrollments")
        .select("student_id")
        .eq("course_id", course_id)
        .execute()
    )
    student_ids = [row["student_id"] for row in (enrollment_resp.data or []) if row.get("student_id")]

    students: list[dict[str, Any]] = []
    for student_id in student_ids:
        profile_resp = (
            client.table("profiles")
            .select("id, full_name, preferred_name, email, is_guaranteed")
            .eq("id", student_id)
            .limit(1)
            .execute()
        )
        rows = profile_resp.data or []
        if rows:
            students.append(rows[0])
    return students


def enroll_student(course_id: str, student_id: str) -> dict[str, Any]:
    """Enroll a student in a course. Used by the "add a student" side of the
    admin course detail page's manage-students popup."""
    client = get_service_client()

    course_resp = client.table("courses").select("id").eq("id", course_id).limit(1).execute()
    if not (course_resp.data or []):
        raise CourseValidationError("Course not found.")

    profile_resp = (
        client.table("profiles").select("id, role").eq("id", student_id).limit(1).execute()
    )
    profile_rows = profile_resp.data or []
    if not profile_rows or profile_rows[0].get("role") != "student":
        raise CourseValidationError("Selected profile is not a student.")

    if is_student_enrolled(course_id, student_id):
        raise CourseValidationError("This student is already enrolled in this course.")

    try:
        resp = (
            client.table("course_enrollments")
            .insert({"course_id": course_id, "student_id": student_id})
            .execute()
        )
    except Exception as exc:
        if is_unique_violation(exc):
            raise CourseValidationError(
                "This student is already enrolled in this course."
            ) from exc
        raise
    rows = resp.data or []
    return rows[0] if rows else {"course_id": course_id, "student_id": student_id}


def unenroll_student(course_id: str, student_id: str) -> None:
    """Remove a student's enrollment from a course. Used by the "remove"
    side of the admin course detail page's manage-students popup."""
    client = get_service_client()
    resp = (
        client.table("course_enrollments")
        .delete()
        .eq("course_id", course_id)
        .eq("student_id", student_id)
        .execute()
    )
    if not (resp.data or []):
        raise CourseValidationError("This student is not enrolled in this course.")


def set_student_guarantee(student_id: str, is_guaranteed: bool) -> dict[str, Any]:
    """Set a student's guaranteed-pass flag (profiles.is_guaranteed).

    This is a per-student attribute, not per-enrollment — the checkbox next
    to a student in the manage-students popup edits the same profile row
    regardless of which course the popup was opened from.
    """
    client = get_service_client()
    profile_resp = (
        client.table("profiles").select("id, role").eq("id", student_id).limit(1).execute()
    )
    profile_rows = profile_resp.data or []
    if not profile_rows or profile_rows[0].get("role") != "student":
        raise CourseValidationError("Selected profile is not a student.")

    update_resp = (
        client.table("profiles")
        .update({"is_guaranteed": is_guaranteed})
        .eq("id", student_id)
        .execute()
    )
    rows = update_resp.data or []
    return rows[0] if rows else {"id": student_id, "is_guaranteed": is_guaranteed}


def set_course_zoom_link(course_id: str, zoom_link: str) -> dict[str, Any]:
    """Set a course's live-class link (courses.zoom_link)."""
    client = get_service_client()
    update_resp = (
        client.table("courses")
        .update({"zoom_link": zoom_link})
        .eq("id", course_id)
        .execute()
    )
    rows = update_resp.data or []
    if not rows:
        raise CourseValidationError("Course not found.")
    return rows[0]


def set_course_drive_link(course_id: str, drive_link: str) -> dict[str, Any]:
    """Set a course's recording link (courses.drive_link)."""
    client = get_service_client()
    update_resp = (
        client.table("courses")
        .update({"drive_link": drive_link})
        .eq("id", course_id)
        .execute()
    )
    rows = update_resp.data or []
    if not rows:
        raise CourseValidationError("Course not found.")
    return rows[0]


def _sanitize_filename(filename: str) -> str:
    """Strip any directory component so the original name can't be used to
    escape the per-course prefix in the storage path."""
    name = filename.strip().replace("\\", "/").rsplit("/", 1)[-1]
    return name or "file"


def list_course_materials(course_id: str) -> list[dict[str, Any]]:
    """Return a course's materials, newest first, each with a short-lived
    signed download URL for the file in Storage."""
    client = get_service_client()
    resp = (
        client.table("course_materials")
        .select("id, course_id, title, file_path, uploaded_by, uploaded_at")
        .eq("course_id", course_id)
        .order("uploaded_at", desc=True)
        .execute()
    )
    rows = resp.data or []
    for row in rows:
        row["download_url"] = create_signed_url(_MATERIALS_BUCKET, row["file_path"])
    return rows


def create_course_material(
    course_id: str, filename: str, content: bytes, content_type: str, uploaded_by: str
) -> dict[str, Any]:
    """Upload a file to the course-materials bucket and record it in
    course_materials. Used by the admin course detail page's materials
    upload control."""
    client = get_service_client()
    course_resp = client.table("courses").select("id").eq("id", course_id).limit(1).execute()
    if not (course_resp.data or []):
        raise CourseValidationError("Course not found.")

    title = _sanitize_filename(filename)
    storage_path = f"{course_id}/{uuid.uuid4().hex}-{title}"
    upload_object(_MATERIALS_BUCKET, storage_path, content, content_type)

    try:
        resp = (
            client.table("course_materials")
            .insert(
                {
                    "course_id": course_id,
                    "title": title,
                    "file_path": storage_path,
                    "uploaded_by": uploaded_by,
                }
            )
            .execute()
        )
    except Exception:
        remove_object(_MATERIALS_BUCKET, storage_path)
        raise

    rows = resp.data or []
    row = rows[0] if rows else {"course_id": course_id, "title": title, "file_path": storage_path}
    row["download_url"] = create_signed_url(_MATERIALS_BUCKET, storage_path)
    return row


def delete_course_material(course_id: str, material_id: str) -> None:
    """Delete a course material's row and its file in Storage."""
    client = get_service_client()
    resp = (
        client.table("course_materials")
        .select("id, file_path")
        .eq("id", material_id)
        .eq("course_id", course_id)
        .limit(1)
        .execute()
    )
    rows = resp.data or []
    if not rows:
        raise CourseValidationError("Material not found.")

    client.table("course_materials").delete().eq("id", material_id).execute()
    remove_object(_MATERIALS_BUCKET, rows[0]["file_path"])


_RECORD_TABLES = {"attendance": "attendance_records", "homework": "homework_records"}
# The free-text column each table uses for its per-session label
# ("Class 01" / "Homework 01") -- these tables predate this feature and were
# created by hand with different column names per kind.
_RECORD_LABEL_COLUMNS = {"attendance": "class_num", "homework": "homework_num"}
_RECORD_LABEL_PREFIXES = {"attendance": "Class", "homework": "Homework"}
# `status` is a free-text column too (no boolean), constrained by a CHECK
# constraint on each table to a specific set of lowercase values -- these are
# the two we use per kind, checked vs. unchecked. NOTE: the columns' declared
# defaults ("Absent" / "Not submitted") are capitalized/worded differently
# and do NOT satisfy their own table's CHECK constraint (verified against the
# live database) -- so a status value must always be supplied explicitly on
# insert rather than relying on the column default.
_RECORD_ON_STATUS = {"attendance": "present", "homework": "submitted"}
_RECORD_OFF_STATUS = {"attendance": "absent", "homework": "missing"}


def _record_table(kind: str) -> str:
    table = _RECORD_TABLES.get(kind)
    if table is None:
        raise CourseValidationError(f'Unknown record kind "{kind}".')
    return table


def _normalize_record(kind: str, row: dict[str, Any]) -> dict[str, Any]:
    """Map a raw attendance_records/homework_records row (whose label column
    is named differently per kind) onto the shared CourseRecordOut shape."""
    label_column = _RECORD_LABEL_COLUMNS[kind]
    return {
        "id": row["id"],
        "course_id": row["course_id"],
        "student_id": row["student_id"],
        "label": row.get(label_column),
        "status": row.get("status"),
        "is_checked": row.get("status") == _RECORD_ON_STATUS[kind],
        "recorded_by": row.get("recorded_by"),
        "recorded_at": row.get("recorded_at"),
    }


def list_course_records(course_id: str) -> dict[str, list[dict[str, Any]]]:
    """Return every attendance/homework record row for a course, grouped by
    kind and ordered by session label. Used on page load to detect whether a
    record set already exists for a course (and if so, which kinds and how
    many sessions) so the grid can be restored after a refresh."""
    client = get_service_client()
    result: dict[str, list[dict[str, Any]]] = {}
    for kind, table in _RECORD_TABLES.items():
        label_column = _RECORD_LABEL_COLUMNS[kind]
        resp = (
            client.table(table)
            .select(f"id, course_id, student_id, {label_column}, status, recorded_by, recorded_at")
            .eq("course_id", course_id)
            .order(label_column)
            .execute()
        )
        result[kind] = [_normalize_record(kind, row) for row in (resp.data or [])]
    return result


def create_course_records(
    course_id: str, kinds: list[str], session_count: int, recorded_by: str
) -> dict[str, list[dict[str, Any]]]:
    """Bulk-create attendance/homework rows for every enrolled student across
    every session (1..session_count), including sessions that haven't
    happened yet. Used by the admin course detail page's "Create a record"
    modal. Refuses to run twice for the same kind so an accidental re-create
    can't wipe out checkboxes already ticked."""
    students = get_course_students(course_id)
    if not students:
        raise CourseValidationError("This course has no enrolled students yet.")

    client = get_service_client()
    for kind in kinds:
        table = _record_table(kind)
        existing_resp = (
            client.table(table).select("id").eq("course_id", course_id).limit(1).execute()
        )
        if existing_resp.data:
            raise CourseValidationError(f'"{kind}" records already exist for this course.')

    for kind in kinds:
        table = _record_table(kind)
        label_column = _RECORD_LABEL_COLUMNS[kind]
        prefix = _RECORD_LABEL_PREFIXES[kind]
        off_status = _RECORD_OFF_STATUS[kind]
        rows = [
            {
                "course_id": course_id,
                "student_id": student["id"],
                label_column: f"{prefix} {session:02d}",
                "status": off_status,
                "recorded_by": recorded_by,
            }
            for student in students
            for session in range(1, session_count + 1)
        ]
        client.table(table).insert(rows).execute()

    return list_course_records(course_id)


def delete_course_records(course_id: str, kind: str) -> None:
    """Delete every attendance/homework row for a course — the "Delete
    table" control on the admin course detail page's attendance section.
    Clears the whole grid (every student, every session) for this kind in
    one go; idempotent if there's nothing to delete."""
    table = _record_table(kind)
    client = get_service_client()
    client.table(table).delete().eq("course_id", course_id).execute()


def set_course_record(
    course_id: str, kind: str, record_id: str, is_checked: bool, recorded_by: str
) -> dict[str, Any]:
    """Toggle a single attendance/homework checkbox cell, stamping who last
    recorded it."""
    table = _record_table(kind)
    status_value = _RECORD_ON_STATUS[kind] if is_checked else _RECORD_OFF_STATUS[kind]
    client = get_service_client()
    update_resp = (
        client.table(table)
        .update({"status": status_value, "recorded_by": recorded_by})
        .eq("id", record_id)
        .eq("course_id", course_id)
        .execute()
    )
    rows = update_resp.data or []
    if not rows:
        raise CourseValidationError("Record not found.")
    return _normalize_record(kind, rows[0])
