"use client";

import Link from "next/link";

import { AccountMenu, type AccountProfile } from "../../../account-menu";
import { AttendanceSection } from "../../../attendance-section";
import { CourseMaterialsSection } from "../../../course-materials-section";
import { LanguageProvider, useLanguage } from "../../../i18n/language-context";
import { LanguageSwitcher } from "../../../language-switcher";
import { studentDashboardDictionaries, courseDetailDictionaries } from "../../../i18n/translations";

type Course = {
  id: string;
  name: string;
  zoom_link: string | null;
  drive_link: string | null;
};

type Student = {
  id: string;
  full_name: string | null;
  preferred_name: string | null;
  email: string | null;
};

function studentDisplayName(student: Student): string {
  if (student.full_name) {
    return student.preferred_name
      ? `${student.full_name}（${student.preferred_name}）`
      : student.full_name;
  }
  return student.preferred_name ?? student.email ?? student.id;
}

type Props = {
  fallbackEmail?: string | null;
  profile: AccountProfile;
  course: Course | null;
  teacherName: string | null;
  students: Student[];
};

function CourseDetailBody({ fallbackEmail, profile, course, teacherName, students }: Props) {
  const { locale } = useLanguage();
  const t = studentDashboardDictionaries[locale];
  const cd = courseDetailDictionaries[locale];

  return (
    <main className="scheduler-page">
      <section className="scheduler-panel">
        <header className="dashboard-toolbar">
          <div className="dashboard-toolbar-brand">
            <span className="dashboard-wordmark">JIARUI</span>
            <nav className="dashboard-nav">
              <Link href="/teacher-dashboard" className="dashboard-nav-link is-active">
                {t.dashboardNav}
              </Link>
              <Link
                href="/calendar-view"
                className="dashboard-nav-link"
                target="_blank"
                rel="noopener noreferrer"
              >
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
          href="/teacher-dashboard"
          className="account-button account-info-trigger course-detail-back-link"
        >
          {cd.backToCourses}
        </Link>

        <section className="dashboard-courses">
          {course ? (
            <>
              <div className="dashboard-courses-header">
                <h2>{course.name}</h2>
                {/* {teacherName && (
                  <span className="account-info-trigger course-detail-teacher-badge">{teacherName}</span>
                )} */}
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
              <CourseMaterialsSection locale={locale} courseId={course.id} role="teacher" />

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
              </section>

              <AttendanceSection locale={locale} courseId={course.id} students={students} role="teacher" />
            </div>

            <aside className="dashboard-courses course-detail-students">
              <h1>{cd.studentsTitle}</h1>
              {students.length === 0 ? (
                <p>{cd.noStudents}</p>
              ) : (
                students.map((student) => (
                  <p key={student.id}>{studentDisplayName(student)}</p>
                ))
              )}
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

export function TeacherCourseDetailContent(props: Props) {
  return (
    <LanguageProvider>
      <CourseDetailBody {...props} />
    </LanguageProvider>
  );
}
