"use client";

import Link from "next/link";

import { AccountMenu, type AccountProfile } from "../account-menu";
import { LanguageProvider, useLanguage } from "../i18n/language-context";
import { LanguageSwitcher } from "../language-switcher";
import { studentDashboardDictionaries } from "../i18n/translations";

type Course = {
  id: string;
  name: string;
};

type Props = {
  fallbackEmail?: string | null;
  profile: AccountProfile;
  isGuaranteed: boolean;
  courses: Course[];
};

function DashboardBody({ fallbackEmail, profile, isGuaranteed, courses }: Props) {
  const { locale } = useLanguage();
  const t = studentDashboardDictionaries[locale];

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

        <section className="dashboard-courses">
          <h2>{t.coursesTitle}</h2>
          {courses.length === 0 ? (
            <p>{t.comingSoon}</p>
          ) : (
            <ul className="admin-preview-list">
              {courses.map((course) => (
                <li key={course.id}>
                  <Link href={`/student-dashboard/courses/${course.id}`} className="dashboard-course-link">
                    {course.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}

export function StudentDashboardContent(props: Props) {
  return (
    <LanguageProvider>
      <DashboardBody {...props} />
    </LanguageProvider>
  );
}
