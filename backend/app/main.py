"""FastAPI application entrypoint for the office-hour scheduler backend.

This is scaffolding only — no domain features are implemented yet. It exposes
a single ``/health`` endpoint so the dev server can be verified end-to-end.
"""

from typing import Literal, Optional

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
import httpx

from app.auth import get_current_user, require_active_user, require_admin, require_admin_or_teacher
from app.config import get_settings
from app.courses import (
    CourseValidationError,
    assign_next_teacher_slot,
    create_course,
    create_course_material,
    create_course_records,
    delete_course_material,
    delete_course_records,
    enroll_student,
    get_course,
    get_course_students,
    get_course_teacher,
    get_course_teachers,
    is_student_enrolled,
    list_all_courses,
    list_all_students,
    list_all_teachers,
    list_course_materials,
    list_course_records,
    list_courses_for_student,
    list_courses_for_teacher,
    remove_course_teacher,
    set_course_drive_link,
    set_course_record,
    set_course_zoom_link,
    set_student_guarantee,
    unenroll_student,
)
from app.reservations import ReservationError, SupabaseReservationRepo, create_reservation
from app.schemas import (
    AssignTeacherRequest,
    CourseCreate,
    CourseMaterialOut,
    CourseOut,
    CourseRecordOut,
    CourseStudentOut,
    CourseTeacherOut,
    CourseTeachersOut,
    CreateCourseRecordsRequest,
    CurrentUser,
    EnrollStudentRequest,
    Profile,
    RecordKind,
    RegisterCreate,
    ReservationCreate,
    ReservationOut,
    SetCourseDriveLinkRequest,
    SetCourseRecordRequest,
    SetCourseZoomLinkRequest,
    SetStudentGuaranteeRequest,
)

_MAX_MATERIAL_UPLOAD_BYTES = 25 * 1024 * 1024
from app.slot_generator import cleanup_slots_before_current_month, generate_upcoming_months
from app.slot_generator import preview_cleanup_slots_before_current_month, preview_upcoming_months
from app.supabase_client import get_service_client

settings = get_settings()


def _parse_cors_origins(raw_origins: str) -> list[str]:
    return [
        origin.strip().rstrip("/")
        for origin in raw_origins.split(",")
        if origin.strip()
    ]


app = FastAPI(
    title="Office Hour Scheduler API",
    version="0.1.0",
)

# Allow configured production frontends plus local Next.js dev servers.
app.add_middleware(
    CORSMiddleware,
    allow_origins=_parse_cors_origins(settings.cors_origins),
    allow_origin_regex=r"^http://localhost:\d+$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    """Liveness probe. Returns service status and the configured timezone."""
    return {"status": "ok", "timezone": settings.timezone}


@app.get("/me", response_model=Profile)
def read_me(user: CurrentUser = Depends(require_active_user)) -> Profile:
    """Return the authenticated user's profile.

    Requires a valid Supabase JWT AND an active, non-expired account (§3).
    Demonstrates the verification + access-guard dependencies end to end.
    """
    return user.profile


@app.get("/me/identity")
def read_identity(user: CurrentUser = Depends(get_current_user)) -> dict:
    """Lightweight identity echo — valid token only (no access-window check).

    Useful for confirming a token verifies and which role it carries.
    """
    return {"id": user.id, "email": user.email, "role": user.role}


@app.post("/auth/register", status_code=status.HTTP_201_CREATED)
def register_user(payload: RegisterCreate) -> dict:
    """Create a confirmed Supabase Auth user without sending confirmation email."""
    client = get_service_client()
    conflicts = _registration_conflicts(
        payload.email,
        payload.phone,
        payload.wechat,
        client,
    )
    if any(conflicts.values()):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=conflicts)

    try:
        created = _create_confirmed_supabase_user(payload)
    except httpx.HTTPStatusError as exc:
        raise _registration_http_error(exc) from exc

    return {
        "id": created.get("id"),
        "email": created.get("email", payload.email),
        "message": "Account created. You can log in now.",
    }


def _registration_conflicts(
    email: str,
    phone: str,
    wechat: str,
    client,
) -> dict[str, bool]:
    checks = {
        "email_taken": ("email", email.lower()),
        "phone_taken": ("phone", phone),
        "wechat_taken": ("wechat", wechat),
    }
    result: dict[str, bool] = {}
    for key, (column, value) in checks.items():
        resp = (
            client.table("profiles")
            .select("id")
            .eq(column, value)
            .limit(1)
            .execute()
        )
        result[key] = bool(resp.data or [])
    return result


def _create_confirmed_supabase_user(payload: RegisterCreate) -> dict:
    url = settings.supabase_url.rstrip("/")
    service_key = settings.supabase_service_role_key
    if not url or not service_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Supabase service role is not configured",
        )

    response = httpx.post(
        f"{url}/auth/v1/admin/users",
        headers={
            "apikey": service_key,
            "Authorization": f"Bearer {service_key}",
            "Content-Type": "application/json",
        },
        json={
            "email": payload.email,
            "password": payload.password,
            "email_confirm": True,
            "user_metadata": {
                "full_name": payload.full_name,
                "phone": payload.phone,
                "wechat": payload.wechat,
                "preferred_name": payload.preferred_name,
            },
        },
        timeout=30.0,
    )
    response.raise_for_status()
    return response.json()


def _registration_http_error(exc: httpx.HTTPStatusError) -> HTTPException:
    try:
        body = exc.response.json()
    except ValueError:
        body = {"message": exc.response.text}

    message = str(body.get("message") or body.get("error") or "Could not create account")
    lowered = message.lower()
    if "already" in lowered and "email" in lowered:
        return HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={"email_taken": True, "phone_taken": False, "wechat_taken": False},
        )
    return HTTPException(status_code=exc.response.status_code, detail=message)


@app.post("/reservations", response_model=ReservationOut)
def create_current_user_reservation(
    payload: ReservationCreate,
    user: CurrentUser = Depends(require_active_user),
) -> dict:
    """Book a slot for the current student (PROJECT_SPEC §5, §6)."""
    try:
        return create_reservation(payload, user, SupabaseReservationRepo())
    except ReservationError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc


@app.get("/reservations", response_model=list[ReservationOut])
def list_current_user_reservations(
    user: CurrentUser = Depends(require_active_user),
) -> list[dict]:
    """Return the current user's own reservations."""
    return SupabaseReservationRepo().list_own_reservations(user.id)


@app.post("/reservations/{reservation_id}/cancel", response_model=ReservationOut)
def cancel_current_user_reservation(
    reservation_id: str,
    user: CurrentUser = Depends(require_active_user),
) -> dict:
    """Cancel the current user's active reservation, freeing the slot."""
    cancelled = SupabaseReservationRepo().cancel_reservation(reservation_id, user.id)
    if cancelled is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active reservation not found",
        )
    return cancelled


@app.get("/slots/booked")
def get_booked_slots(
    start_date: str,
    end_date: str,
    user: CurrentUser = Depends(get_current_user),
) -> dict:
    """Return list of booked slots (date and time) that are booked by any student in the date range.
    
    This is accessible to authenticated users so they can see which slots are
    taken without revealing who booked them.
    """
    from datetime import date as dateclass
    try:
        start = dateclass.fromisoformat(start_date)
        end = dateclass.fromisoformat(end_date)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date format. Use YYYY-MM-DD.",
        )
    
    booked_slots = SupabaseReservationRepo().get_booked_slots(start, end)
    return {"booked_slots": booked_slots}


@app.get("/calendar-view/reservations")
def get_calendar_view_reservations(
    start_date: str,
    end_date: str,
) -> dict:
    """Return all active reservations with basic student info for calendar view.
    
    This is publicly accessible (no authentication required) so anyone can see
    which slots are booked and basic student information (name, wechat).
    """
    from datetime import date as dateclass
    try:
        start = dateclass.fromisoformat(start_date)
        end = dateclass.fromisoformat(end_date)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date format. Use YYYY-MM-DD.",
        )
    
    reservations = SupabaseReservationRepo().get_reservations_with_student_info(start, end)
    return {"reservations": reservations}


@app.get("/admin/courses", response_model=list[CourseOut])
def admin_list_courses(user: CurrentUser = Depends(require_admin)) -> list[dict]:
    """List every course (including archived), newest embedded start date
    first. Queried fresh on every request, so an admin sees the current
    state of the table on every dashboard load/login."""
    return list_all_courses()


@app.post("/admin/courses", response_model=CourseOut, status_code=status.HTTP_201_CREATED)
def admin_create_course(
    payload: CourseCreate, user: CurrentUser = Depends(require_admin)
) -> dict:
    """Create a course. Enforces the same exam/course-type pairing rule the
    create-course dropdown enforces client-side (§ see app.courses).
    `teacher_id` is optional and may be null."""
    try:
        return create_course(
            payload.exam_type, payload.course_type, payload.start_date, payload.teacher_id
        )
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.get("/admin/teachers", response_model=list[CourseTeacherOut])
def admin_list_teachers(user: CurrentUser = Depends(require_admin)) -> list[dict]:
    """List every teacher, alphabetically by full name — used to populate the
    (optional) teacher dropdown on the create-course form."""
    return list_all_teachers()


@app.get("/admin/courses/{course_id}", response_model=CourseOut)
def admin_get_course(course_id: str, user: CurrentUser = Depends(require_admin_or_teacher)) -> dict:
    """Return a single course by id. Shared by the admin and teacher dashboards."""
    course = get_course(course_id)
    if course is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    return course


@app.patch("/admin/courses/{course_id}/zoom-link", response_model=CourseOut)
def admin_set_course_zoom_link(
    course_id: str,
    payload: SetCourseZoomLinkRequest,
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Set the live-class link for a course (courses.zoom_link)."""
    try:
        return set_course_zoom_link(course_id, payload.zoom_link)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.patch("/admin/courses/{course_id}/drive-link", response_model=CourseOut)
def admin_set_course_drive_link(
    course_id: str,
    payload: SetCourseDriveLinkRequest,
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Set the recording link for a course (courses.drive_link)."""
    try:
        return set_course_drive_link(course_id, payload.drive_link)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.get("/admin/courses/{course_id}/teacher", response_model=Optional[CourseTeacherOut])
def admin_get_course_teacher(
    course_id: str, user: CurrentUser = Depends(require_admin_or_teacher)
) -> Optional[dict]:
    """Return the assigned teacher for a course, or null if unassigned."""
    return get_course_teacher(course_id)


@app.get("/admin/courses/{course_id}/teachers", response_model=CourseTeachersOut)
def admin_get_course_teachers(
    course_id: str, user: CurrentUser = Depends(require_admin)
) -> dict:
    """Return both teacher slots (teacher + co_teacher) for the admin course
    detail page, which needs to know each slot's fill state to decide
    whether to show an "Add teacher" button."""
    return get_course_teachers(course_id)


@app.post("/admin/courses/{course_id}/teacher", status_code=status.HTTP_200_OK)
def admin_assign_course_teacher(
    course_id: str,
    payload: AssignTeacherRequest,
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Assign a teacher to whichever teacher slot on this course is empty
    (primary first, then co-teacher) — see app.courses.assign_next_teacher_slot."""
    try:
        return assign_next_teacher_slot(course_id, payload.teacher_id)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.delete("/admin/courses/{course_id}/teachers/{slot}", status_code=status.HTTP_200_OK)
def admin_remove_course_teacher(
    course_id: str,
    slot: Literal["teacher", "co_teacher"],
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Clear one teacher slot on a course back to null — the "delete" choice
    in the admin's remove-teacher confirmation popup."""
    try:
        return remove_course_teacher(course_id, slot)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.get("/admin/courses/{course_id}/students", response_model=list[CourseStudentOut])
def admin_get_course_students(
    course_id: str, user: CurrentUser = Depends(require_admin_or_teacher)
) -> list[dict]:
    """Return the students enrolled in a course."""
    return get_course_students(course_id)


@app.post("/admin/courses/{course_id}/students", status_code=status.HTTP_201_CREATED)
def admin_enroll_course_student(
    course_id: str,
    payload: EnrollStudentRequest,
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Enroll a student in a course — the "add" side of the admin course
    detail page's manage-students popup."""
    try:
        return enroll_student(course_id, payload.student_id)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.delete(
    "/admin/courses/{course_id}/students/{student_id}", status_code=status.HTTP_204_NO_CONTENT
)
def admin_unenroll_course_student(
    course_id: str,
    student_id: str,
    user: CurrentUser = Depends(require_admin),
) -> None:
    """Remove a student's enrollment — the "remove" side of the admin course
    detail page's manage-students popup."""
    try:
        unenroll_student(course_id, student_id)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.get("/admin/courses/{course_id}/materials", response_model=list[CourseMaterialOut])
def admin_list_course_materials(
    course_id: str, user: CurrentUser = Depends(require_admin_or_teacher)
) -> list[dict]:
    """List a course's materials. Shared by the admin and teacher dashboards."""
    return list_course_materials(course_id)


@app.post(
    "/admin/courses/{course_id}/materials",
    response_model=CourseMaterialOut,
    status_code=status.HTTP_201_CREATED,
)
async def admin_upload_course_material(
    course_id: str,
    file: UploadFile = File(...),
    user: CurrentUser = Depends(require_admin_or_teacher),
) -> dict:
    """Upload a file to the course-materials bucket and record it — the
    upload control in the admin and teacher course detail pages' materials
    sections."""
    content = await file.read()
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File is empty.")
    if len(content) > _MAX_MATERIAL_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File exceeds the 25MB upload limit.",
        )

    try:
        return create_course_material(
            course_id,
            file.filename or "file",
            content,
            file.content_type or "application/octet-stream",
            user.id,
        )
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.delete(
    "/admin/courses/{course_id}/materials/{material_id}", status_code=status.HTTP_204_NO_CONTENT
)
def admin_delete_course_material(
    course_id: str,
    material_id: str,
    user: CurrentUser = Depends(require_admin),
) -> None:
    """Delete a course material — the "remove" control in the admin course
    detail page's materials section. Admin-only: teachers can upload
    materials but not delete them."""
    try:
        delete_course_material(course_id, material_id)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.get("/admin/courses/{course_id}/records", response_model=dict[str, list[CourseRecordOut]])
def admin_list_course_records(
    course_id: str, user: CurrentUser = Depends(require_admin_or_teacher)
) -> dict[str, list[dict]]:
    """Return every attendance/homework record for a course, grouped by kind
    ({"attendance": [...], "homework": [...]}, either list empty if that kind
    hasn't been created yet). Shared by the admin and teacher dashboards —
    both see and edit the exact same rows for a course. Used to restore the
    attendance grid after a refresh."""
    return list_course_records(course_id)


@app.post("/admin/courses/{course_id}/records", response_model=dict[str, list[CourseRecordOut]])
def admin_create_course_records(
    course_id: str,
    payload: CreateCourseRecordsRequest,
    user: CurrentUser = Depends(require_admin),
) -> dict[str, list[dict]]:
    """Bulk-create the attendance/homework grid for a course — the "Create a
    record" modal on the admin course detail page's attendance section.
    Creates one row per enrolled student x per class session (1..session
    count), including sessions that haven't happened yet. Admin-only:
    teachers can record attendance/homework but not create or delete the
    table itself."""
    try:
        return create_course_records(course_id, payload.kinds, payload.session_count, user.id)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.delete(
    "/admin/courses/{course_id}/records/{kind}", status_code=status.HTTP_204_NO_CONTENT
)
def admin_delete_course_records(
    course_id: str,
    kind: RecordKind,
    user: CurrentUser = Depends(require_admin),
) -> None:
    """Delete every attendance/homework row for a course — the "Delete
    table" control on the admin course detail page's attendance section.
    Admin-only: teachers can record attendance/homework but not create or
    delete the table itself."""
    delete_course_records(course_id, kind)


@app.patch(
    "/admin/courses/{course_id}/records/{kind}/{record_id}", response_model=CourseRecordOut
)
def admin_set_course_record(
    course_id: str,
    kind: RecordKind,
    record_id: str,
    payload: SetCourseRecordRequest,
    user: CurrentUser = Depends(require_admin_or_teacher),
) -> dict:
    """Toggle a single attendance/homework checkbox cell in the grid. Shared
    by the admin and teacher dashboards — both edit the exact same rows."""
    try:
        return set_course_record(course_id, kind, record_id, payload.is_checked, user.id)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.get("/admin/students", response_model=list[CourseStudentOut])
def admin_list_students(user: CurrentUser = Depends(require_admin)) -> list[dict]:
    """List every student, alphabetically by full name — used to populate
    the "add a student" dropdown on the manage-students popup."""
    return list_all_students()


@app.patch("/admin/students/{student_id}", status_code=status.HTTP_200_OK)
def admin_set_student_guarantee(
    student_id: str,
    payload: SetStudentGuaranteeRequest,
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Set a student's guaranteed-pass flag — the checkbox behind the edit
    icon next to each enrolled student in the manage-students popup. This
    edits profiles.is_guaranteed directly, independent of any one course."""
    try:
        return set_student_guarantee(student_id, payload.is_guaranteed)
    except CourseValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail) from exc


@app.get("/teacher/courses", response_model=list[CourseOut])
def list_my_taught_courses(user: CurrentUser = Depends(require_admin_or_teacher)) -> list[dict]:
    """List non-archived courses where the current user is teacher or co-teacher."""
    return list_courses_for_teacher(user.id)


@app.get("/student/courses", response_model=list[CourseOut])
def list_my_enrolled_courses(user: CurrentUser = Depends(require_active_user)) -> list[dict]:
    """List non-archived courses the current user is enrolled in."""
    return list_courses_for_student(user.id)


@app.get("/student/courses/{course_id}", response_model=CourseOut)
def get_my_enrolled_course(
    course_id: str, user: CurrentUser = Depends(require_active_user)
) -> dict:
    """Return a single enrolled course by id."""
    if not is_student_enrolled(course_id, user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    course = get_course(course_id)
    if course is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    return course


@app.get("/student/courses/{course_id}/teacher", response_model=Optional[CourseTeacherOut])
def get_my_enrolled_course_teacher(
    course_id: str, user: CurrentUser = Depends(require_active_user)
) -> Optional[dict]:
    """Return the teacher for an enrolled course, or null if unassigned."""
    if not is_student_enrolled(course_id, user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    return get_course_teacher(course_id)


@app.get("/student/courses/{course_id}/materials", response_model=list[CourseMaterialOut])
def get_my_enrolled_course_materials(
    course_id: str, user: CurrentUser = Depends(require_active_user)
) -> list[dict]:
    """List materials for an enrolled course."""
    if not is_student_enrolled(course_id, user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    return list_course_materials(course_id)


@app.post("/admin/time-slots/generate")
def admin_generate_time_slots(
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Generate the next two months of slots from the CSV schedule."""
    generated_weeks = generate_upcoming_months(months=2)
    return {
        "generated_weeks": [week.isoformat() for week in generated_weeks],
        "weeks_count": len(generated_weeks),
    }


@app.get("/admin/time-slots/generate/preview")
def admin_preview_generate_time_slots(
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Preview the next two months of CSV-generated weeks."""
    weeks = preview_upcoming_months(months=2)
    return {"weeks": weeks, "weeks_count": len(weeks)}


@app.post("/admin/time-slots/cleanup")
def admin_cleanup_time_slots(
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Delete slot rows before the current month."""
    deleted_count = cleanup_slots_before_current_month()
    return {"deleted_count": deleted_count}


@app.get("/admin/time-slots/cleanup/preview")
def admin_preview_cleanup_time_slots(
    user: CurrentUser = Depends(require_admin),
) -> dict:
    """Preview slot rows before the current month."""
    return preview_cleanup_slots_before_current_month()
