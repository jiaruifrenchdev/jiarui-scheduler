"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import type { BookingPhase } from "./calendar-data";
import type { Locale } from "./i18n/translations";
import { reservationDictionaries } from "./i18n/translations";
import { renderTemplate } from "./i18n/render-template";

type ReservationLite = {
  dayLabel: string;
  start: string;
  topic: string;
  examType: string;
};

type Props = {
  phase: BookingPhase;
  loggedIn: boolean;
  reservations?: ReservationLite[];
  comeBackLabel?: string;
  allDaysBooked?: boolean;
  weekLabel?: string;
  isCurrentWeekView?: boolean;
  // When provided, the header renders in this locale and hides its own
  // toggle — the page's own language switcher controls it instead. When
  // omitted (e.g. the public /calendar-view page), it falls back to its
  // original standalone EN/ZH toggle.
  locale?: Locale;
};

export function TalkingBrandHeader({
  phase,
  loggedIn,
  reservations = [],
  comeBackLabel,
  allDaysBooked = false,
  weekLabel,
  isCurrentWeekView = false,
  locale: controlledLocale,
}: Props) {
  const [zh, setZh] = useState(false);
  const locale: Locale = controlledLocale ?? (zh ? "zh" : "en");
  const showOwnToggle = controlledLocale === undefined;
  const t = reservationDictionaries[locale];

  return (
    <header className="talking-brand-header">
      <div className="talking-brand-mark">
        <Image
          src="/logo.png"
          alt="Jiarui French"
          width={92}
          height={92}
          className="talking-brand-logo"
          priority
          unoptimized
        />
      </div>

      <div className="talking-brand-copy">
        {showOwnToggle && (
          <button
            type="button"
            className="talking-lang-toggle"
            onClick={() => setZh((value) => !value)}
            aria-label={zh ? "Switch to English" : "切换到中文"}
          >
            {zh ? "EN" : "中文"}
          </button>
        )}

        <p className="talking-brand-kicker">{t.owlKicker}</p>
        <OwlMessage
          t={t}
          phase={phase}
          loggedIn={loggedIn}
          reservations={reservations}
          comeBackLabel={comeBackLabel}
          allDaysBooked={allDaysBooked}
          weekLabel={weekLabel}
          isCurrentWeekView={isCurrentWeekView}
        />
      </div>
    </header>
  );
}

function summarize(t: (typeof reservationDictionaries)["en"], reservations: ReservationLite[]): string {
  const first = reservations[0];
  const base = `${first.dayLabel} · ${first.start} (${first.examType} ${first.topic})`;
  if (reservations.length === 1) return base;
  const more = reservations.length - 1;
  return t.owlSummarizeSuffix.replace("{base}", base).replace("{more}", String(more));
}

function OwlMessage({
  t,
  phase,
  loggedIn,
  reservations = [],
  comeBackLabel,
  allDaysBooked,
  weekLabel,
  isCurrentWeekView,
}: Props & { t: (typeof reservationDictionaries)["en"] }) {
  if (!loggedIn) {
    return (
      <p className="talking-brand-text">
        {t.owlNotLoggedInPrefix}
        <Link href="/reservation" className="btn compact-action talking-brand-text">
          <strong>{t.owlNotLoggedInLink}</strong>
        </Link>
        {t.owlNotLoggedInSuffix}
      </p>
    );
  }

  if (isCurrentWeekView) {
    return <p className="talking-brand-text">{t.owlCurrentWeekView}</p>;
  }

  if (allDaysBooked) {
    return (
      <p className="talking-brand-text">
        {renderTemplate(t.owlAllDaysBooked, { weekLabel: weekLabel ?? t.owlWeekLabelFallback })}
      </p>
    );
  }

  if (reservations.length > 0) {
    const summary = summarize(t, reservations);
    if (phase === "phase1") {
      return (
        <p className="talking-brand-text">
          {renderTemplate(t.owlHaveOnePick, { summary, comeBackLabel: comeBackLabel ?? t.owlComeBackFallback })}
        </p>
      );
    }
    if (phase === "phase2") {
      return <p className="talking-brand-text">{renderTemplate(t.owlHaveRemaining, { summary })}</p>;
    }
    if (phase === "gap") {
      return <p className="talking-brand-text">{renderTemplate(t.owlHavePausedGap, { summary })}</p>;
    }
    return <p className="talking-brand-text">{renderTemplate(t.owlHaveReopensMonday, { summary })}</p>;
  }

  if (phase === "phase1") {
    return <p className="talking-brand-text">{renderTemplate(t.owlNoneOnePickWeek)}</p>;
  }
  if (phase === "phase2") {
    return <p className="talking-brand-text">{renderTemplate(t.owlNoneOnePickDay)}</p>;
  }
  if (phase === "gap") {
    return <p className="talking-brand-text">{renderTemplate(t.owlNonePausedGap)}</p>;
  }
  return <p className="talking-brand-text">{renderTemplate(t.owlNoneClosed)}</p>;
}
