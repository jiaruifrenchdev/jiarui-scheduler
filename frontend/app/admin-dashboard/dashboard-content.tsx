"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AccountMenu, type AccountProfile } from "../account-menu";
import { LanguageProvider, useLanguage } from "../i18n/language-context";
import { LanguageSwitcher } from "../language-switcher";
import { studentDashboardDictionaries } from "../i18n/translations";
import { CreateCourseModal } from "./create-course-modal";

type Course = {
  id: string;
  name: string;
};

type Props = {
  fallbackEmail?: string | null;
  profile: AccountProfile;
  courses: Course[];
};

function DashboardBody({ fallbackEmail, profile, courses }: Props) {
  const { locale } = useLanguage();
  const t = studentDashboardDictionaries[locale];
  const router = useRouter();
  const [showCreateCourse, setShowCreateCourse] = useState(false);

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

        <section className="dashboard-courses">
          <div className="dashboard-courses-header">
            <h2>{t.coursesTitle}</h2>
            <button
              type="button"
              className="btn-plain"
              onClick={() => setShowCreateCourse(true)}
            >
              {t.createCourseButton}
            </button>
          </div>
          {courses.length === 0 ? (
            <p>{t.comingSoon}</p>
          ) : (
            <ul className="admin-preview-list">
              {courses.map((course) => (
                <li key={course.id}>
                  <Link href={`/admin-dashboard/courses/${course.id}`} className="dashboard-course-link">
                    {course.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>

      {showCreateCourse && (
        <CreateCourseModal
          locale={locale}
          onClose={() => setShowCreateCourse(false)}
          onCreated={() => {
            setShowCreateCourse(false);
            router.refresh();
          }}
        />
      )}
    </main>
  );
}

export function AdminDashboardContent(props: Props) {
  return (
    <LanguageProvider>
      <DashboardBody {...props} />
    </LanguageProvider>
  );
}
