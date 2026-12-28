"use client";

import Link from "next/link";

import { AccountMenu, type AccountProfile } from "../../../account-menu";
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

type Props = {
  fallbackEmail?: string | null;
  profile: AccountProfile;
  isGuaranteed: boolean;
  course: Course | null;
  teacherName: string | null;
};

function CourseDetailBody({ fallbackEmail, profile, isGuaranteed, course, teacherName }: Props) {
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
              <Link href="/student-dashboard" className="dashboard-nav-link is-active">
                {t.dashboardNav}
              </Link>
              {isGuaranteed && (
                <Link href="/reservation" className="dashboard-nav-link">
                  {t.reservationNav}
                </Link>
              )}
            </nav>
          </div>
          <div className="topbar-actions">
            <AccountMenu fallbackEmail={fallbackEmail} profile={profile} labels={t} showPreferredName />
          </div>
        </header>

        <div className="dashboard-toolbar-below">
          <LanguageSwitcher />
        </div>

        <Link
          href="/student-dashboard"
          className="account-button account-info-trigger course-detail-back-link"
        >
          {cd.backToCourses}
        </Link>

        <section className="dashboard-courses">
          {course ? (
            <div className="dashboard-courses-header">
              <h2>{course.name}</h2>
              {teacherName && (
                <span className="account-info-trigger course-detail-teacher-badge">{teacherName}</span>
              )}
            </div>
          ) : (
            <>
              <h1>{cd.notFoundTitle}</h1>
              <p>{cd.notFoundBody}</p>
            </>
          )}
        </section>

        {course && (
          <div className="course-detail-modules">
            <CourseMaterialsSection locale={locale} courseId={course.id} role="student" />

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
          </div>
        )}
      </section>
    </main>
  );
}

export function StudentCourseDetailContent(props: Props) {
  return (
    <LanguageProvider>
      <CourseDetailBody {...props} />
    </LanguageProvider>
  );
}
