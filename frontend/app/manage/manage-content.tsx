"use client";

import Link from "next/link";

import { AccountMenu, type AccountProfile } from "../account-menu";
import { LanguageProvider, useLanguage } from "../i18n/language-context";
import { LanguageSwitcher } from "../language-switcher";
import { manageDictionaries, studentDashboardDictionaries } from "../i18n/translations";
import { AdminReservationCalendar } from "./admin-reservation-calendar";
import { AdminSlotTools } from "./admin-slot-tools";

type Props = {
  fallbackEmail?: string | null;
  profile: AccountProfile;
};

function ManageBody({ fallbackEmail, profile }: Props) {
  const { locale } = useLanguage();
  const t = studentDashboardDictionaries[locale];
  const m = manageDictionaries[locale];

  return (
    <main className="scheduler-page">
      <section className="scheduler-panel">
        <header className="dashboard-toolbar">
          <div className="dashboard-toolbar-brand">
            <span className="dashboard-wordmark">JIARUI</span>
            <nav className="dashboard-nav">
              <Link href="/admin-dashboard" className="dashboard-nav-link">
                {t.dashboardNav}
              </Link>
              <Link href="/manage" className="dashboard-nav-link is-active">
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

        <div className="scheduler-topbar">
          <div>
            <p className="eyebrow">{m.eyebrow}</p>
            <h1>{m.title}</h1>
            <p className="scheduler-sub">{m.subtitle}</p>
          </div>
        </div>

        <h2 className="admin-section-title">{m.reservationsSectionTitle}</h2>
        <AdminReservationCalendar />

        <h2 className="admin-section-title admin-section-title-spaced">{m.timeSlotsSectionTitle}</h2>
        <AdminSlotTools />
      </section>
    </main>
  );
}

export function ManageContent(props: Props) {
  return (
    <LanguageProvider>
      <ManageBody {...props} />
    </LanguageProvider>
  );
}
