"use client";

import Link from "next/link";

import { AccountMenu, type AccountProfile } from "../account-menu";
import { CalendarGrid, type MyReservation } from "../calendar-grid";
import type { BookingPhase, CalendarSlot } from "../calendar-data";
import { TalkingBrandHeader } from "../talking-brand-header";
import { WeekNav } from "../week-nav";
import { LanguageProvider, useLanguage } from "../i18n/language-context";
import { LanguageSwitcher } from "../language-switcher";
import { reservationDictionaries, studentDashboardDictionaries } from "../i18n/translations";

type Props = {
  fallbackEmail?: string | null;
  profile: AccountProfile;
  phase: BookingPhase;
  myReservations: MyReservation[];
  comeBackLabel: string;
  allDaysBooked: boolean;
  weekLabel: string;
  isCurrentWeekView: boolean;
  torontoLabel: string;
  isDefaultWeek: boolean;
  weekRangeLabelText: string;
  selectedMonday: string;
  defaultMonday: string;
  minMonday: string;
  maxMonday: string;
  slots: CalendarSlot[];
  bookedSlotKeys: string[];
};

function ReservationBody({
  fallbackEmail,
  profile,
  phase,
  myReservations,
  comeBackLabel,
  allDaysBooked,
  weekLabel,
  isCurrentWeekView,
  torontoLabel,
  isDefaultWeek,
  weekRangeLabelText,
  selectedMonday,
  defaultMonday,
  minMonday,
  maxMonday,
  slots,
  bookedSlotKeys,
}: Props) {
  const { locale } = useLanguage();
  const t = reservationDictionaries[locale];
  const td = studentDashboardDictionaries[locale];

  return (
    <main className="scheduler-page">
      <section className="scheduler-panel">
        <header className="dashboard-toolbar">
          <div className="dashboard-toolbar-brand">
            <span className="dashboard-wordmark">JIARUI</span>
            <nav className="dashboard-nav">
              <Link href="/student-dashboard" className="dashboard-nav-link">
                {td.dashboardNav}
              </Link>
              <Link href="/reservation" className="dashboard-nav-link is-active">
                {td.reservationNav}
              </Link>
            </nav>
          </div>
          <div className="topbar-actions">
            <AccountMenu fallbackEmail={fallbackEmail} profile={profile} labels={td} showPreferredName />
          </div>
        </header>

        <div className="dashboard-toolbar-below">
          <LanguageSwitcher />
        </div>

        <TalkingBrandHeader
          phase={phase}
          loggedIn
          reservations={myReservations}
          comeBackLabel={comeBackLabel}
          allDaysBooked={allDaysBooked}
          weekLabel={weekLabel}
          isCurrentWeekView={isCurrentWeekView}
          locale={locale}
        />

        <div className="scheduler-topbar">
          <div>
            <p className="eyebrow">
              {t.eyebrowPrefix} · {torontoLabel}
            </p>
            <h1>{isDefaultWeek ? t.titleDefault : t.titleViewWeek}</h1>
            <p className="scheduler-sub">
              {weekRangeLabelText} · {isDefaultWeek ? t.subtitleDefaultSuffix : t.subtitleViewSuffix}
            </p>
          </div>
        </div>

        <WeekNav
          basePath="/reservation"
          currentMonday={selectedMonday}
          defaultMonday={defaultMonday}
          minMonday={minMonday}
          maxMonday={maxMonday}
          rangeLabel={weekRangeLabelText}
          labels={t}
        />

        <CalendarGrid
          slots={slots}
          editable={isDefaultWeek}
          myReservations={myReservations}
          bookedSlotKeys={bookedSlotKeys}
          disablePastDays
          studentIdentity={{
            fullName: profile.full_name,
            wechat: profile.wechat,
          }}
          labels={t}
        />
      </section>
    </main>
  );
}

export function ReservationContent(props: Props) {
  return (
    <LanguageProvider>
      <ReservationBody {...props} />
    </LanguageProvider>
  );
}
