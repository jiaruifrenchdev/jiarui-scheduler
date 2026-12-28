"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { AccountMenu, type AccountProfile } from "../../../account-menu";
import { CourseMaterialsSection } from "../../../course-materials-section";
import { LanguageProvider, useLanguage } from "../../../i18n/language-context";
import { LanguageSwitcher } from "../../../language-switcher";
import {
  studentDashboardDictionaries,
  courseDetailDictionaries,
  addTeacherDictionaries,
  manageStudentsDictionaries,
} from "../../../i18n/translations";
import { EditIcon } from "../../../edit-icon";
import { AddTeacherModal } from "./add-teacher-modal";
import { RemoveTeacherModal } from "./remove-teacher-modal";
import { ManageStudentsModal } from "./manage-students-modal";
import { AttendanceSection } from "../../../attendance-section";

type Course = {
  id: string;
  name: string;
  zoom_link: string | null;
  drive_link: string | null;
};

type Teacher = {
  id: string;
  full_name: string | null;
};

type Student = {
  id: string;
  full_name: string | null;
  preferred_name: string | null;
  email: string | null;
};

type Props = {
  fallbackEmail?: string | null;
  profile: AccountProfile;
  course: Course | null;
  teacher: Teacher | null;
  coTeacher: Teacher | null;
  students: Student[];
};

function CourseDetailBody({ fallbackEmail, profile, course, teacher, coTeacher, students }: Props) {
  const { locale } = useLanguage();
  const t = studentDashboardDictionaries[locale];
  const cd = courseDetailDictionaries[locale];
  const at = addTeacherDictionaries[locale];
  const ms = manageStudentsDictionaries[locale];
  const router = useRouter();
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [removingSlot, setRemovingSlot] = useState<"teacher" | "co_teacher" | null>(null);
  const [showManageStudents, setShowManageStudents] = useState(false);
  const [zoomLinkInput, setZoomLinkInput] = useState("");
  const [savingZoomLink, setSavingZoomLink] = useState(false);
  const [driveLinkInput, setDriveLinkInput] = useState("");
  const [savingDriveLink, setSavingDriveLink] = useState(false);

  // The "Add teacher" button targets whichever slot is still empty — the
  // primary teacher first, then the co-teacher. Once both are filled, no
  // slot is left to add, so the button disappears.
  const canAddTeacher = !teacher || !coTeacher;

  async function handleUpdateZoomLink() {
    if (!course || !zoomLinkInput.trim()) return;
    setSavingZoomLink(true);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) {
      setSavingZoomLink(false);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/admin/courses/${course.id}/zoom-link`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ zoom_link: zoomLinkInput.trim() }),
        },
      );
      if (response.ok) {
        setZoomLinkInput("");
        router.refresh();
      }
    } finally {
      setSavingZoomLink(false);
    }
  }

  async function handleUpdateDriveLink() {
    if (!course || !driveLinkInput.trim()) return;
    setSavingDriveLink(true);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) {
      setSavingDriveLink(false);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/admin/courses/${course.id}/drive-link`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ drive_link: driveLinkInput.trim() }),
        },
      );
      if (response.ok) {
        setDriveLinkInput("");
        router.refresh();
      }
    } finally {
      setSavingDriveLink(false);
    }
  }

  return (
    <main className="scheduler-page">
      <section className="scheduler-panel">
        <header className="dashboard-toolbar">
          <div className="dashboard-toolbar-brand">
            <span className="dashboard-wordmark">JIARUI</span>
            <nav className="dashboard-nav">
              <Link href="/admin-dashboard" className="dashboard-nav-link is-active">
                {t.dashboardNav}
              </Link>
              <Link href="/manage" className="dashboard-nav-link">
                {t.reservationNav}
              </Link>
            </nav>
          </div>
          <div className="topbar-actions">
            <AccountMenu fallbackEmail={fallbackEmail} profile={profile} labels={t} />
          </div>
        </header>

        <div className="dashboard-toolbar-below">
          <LanguageSwitcher />
        </div>

        <Link
          href="/admin-dashboard"
          className="account-button account-info-trigger course-detail-back-link"
        >
          {cd.backToCourses}
        </Link>

        <section className="dashboard-courses">
          {course ? (
            <>
              <div className="dashboard-courses-header">
                <h2>{course.name}</h2>
                <div className="course-detail-teacher-row">
                  {teacher && (
                    <button
                      type="button"
                      className="account-info-trigger course-detail-teacher-badge is-removable"
                      onClick={() => setRemovingSlot("teacher")}
                    >
                      {teacher.full_name ?? teacher.id}
                    </button>
                  )}
                  {coTeacher && (
                    <button
                      type="button"
                      className="account-info-trigger course-detail-teacher-badge is-removable"
                      onClick={() => setRemovingSlot("co_teacher")}
                    >
                      {coTeacher.full_name ?? coTeacher.id}
                    </button>
                  )}
                  {canAddTeacher && (
                    <button
                      type="button"
                      className="btn-plain"
                      onClick={() => setShowAddTeacher(true)}
                    >
                      {at.addTeacherButton}
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <h1>{cd.notFoundTitle}</h1>
              <p>{cd.notFoundBody}</p>
            </>
          )}
        </section>

        {course && (
          <div className="course-detail-columns">
            <div className="course-detail-modules">
              <CourseMaterialsSection locale={locale} courseId={course.id} role="admin" />

              <section className="dashboard-courses">
                <h1>{cd.liveClassTitle}</h1>
                <p>
                  {course.zoom_link === null ? (
                    cd.comingSoon
                  ) : (
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={/^https?:\/\//i.test(course.zoom_link) ? course.zoom_link : `https://${course.zoom_link}`}
                    >
                      {course.zoom_link}
                    </a>
                  )}
                </p>
                <p><input
                    type="text"
                    value={zoomLinkInput}
                    onChange={(event) => setZoomLinkInput(event.target.value)}
                    autoFocus
                    style={{ border: "1px solid black", cursor: "text", paddingLeft: "2px" }}
                  />
                  <button
                    type="button"
                    className="btn-plain"
                    onClick={handleUpdateZoomLink}
                    disabled={savingZoomLink}
                  >
                    {cd.updateButton}
                  </button></p>
              </section>

              <section className="dashboard-courses">
                <h1>{cd.recordingTitle}</h1>
                <p>
                  {course.drive_link === null ? (
                    cd.comingSoon
                  ) : (
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={/^https?:\/\//i.test(course.drive_link) ? course.drive_link : `https://${course.drive_link}`}
                    >
                      {course.drive_link}
                    </a>
                  )}
                </p>
                <p><input
                    type="text"
                    value={driveLinkInput}
                    onChange={(event) => setDriveLinkInput(event.target.value)}
                    autoFocus
                    style={{ border: "1px solid black", cursor: "text", paddingLeft: "2px" }}
                  />
                  <button
                    type="button"
                    className="btn-plain"
                    onClick={handleUpdateDriveLink}
                    disabled={savingDriveLink}
                  >
                    {cd.updateButton}
                  </button></p>
              </section>

              <AttendanceSection locale={locale} courseId={course.id} students={students} role="admin" />
            </div>

            <aside className="dashboard-courses course-detail-students">
              <div className="course-detail-students-header">
                <h1>{cd.studentsTitle}</h1>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setShowManageStudents(true)}
                  aria-label={ms.editButtonLabel}
                >
                  <EditIcon />
                </button>
              </div>
              {students.length === 0 ? (
                <p>{cd.noStudents}</p>
              ) : (
                students.map((student) => (
                  <p key={student.id}>{student.full_name ?? student.email ?? student.id}</p>
                ))
              )}
            </aside>
          </div>
        )}
      </section>

      {course && showAddTeacher && (
        <AddTeacherModal
          locale={locale}
          courseId={course.id}
          onClose={() => setShowAddTeacher(false)}
          onAssigned={() => {
            setShowAddTeacher(false);
            router.refresh();
          }}
        />
      )}

      {course && removingSlot && (
        <RemoveTeacherModal
          locale={locale}
          courseId={course.id}
          slot={removingSlot}
          teacherName={
            (removingSlot === "teacher" ? teacher?.full_name ?? teacher?.id : coTeacher?.full_name ?? coTeacher?.id) ?? ""
          }
          onClose={() => setRemovingSlot(null)}
          onRemoved={() => {
            setRemovingSlot(null);
            router.refresh();
          }}
        />
      )}

      {course && showManageStudents && (
        <ManageStudentsModal
          locale={locale}
          courseId={course.id}
          onClose={() => setShowManageStudents(false)}
          onChanged={() => router.refresh()}
        />
      )}
    </main>
  );
}

export function CourseDetailContent(props: Props) {
  return (
    <LanguageProvider>
      <CourseDetailBody {...props} />
    </LanguageProvider>
  );
}
