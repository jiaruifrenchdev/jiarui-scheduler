"use client";

import { useEffect, useMemo, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import {
  ExamType,
  Topic,
  dayLabel,
  examTypes,
  minutesToTime,
  currentWeekMondayKey,
  nextTargetWeekMondayKey,
  timeToMinutes,
  topics,
} from "../calendar-data";
import { useLanguage } from "../i18n/language-context";
import { manageDictionaries, reservationDictionaries } from "../i18n/translations";

type SlotRow = {
  id: string;
  slot_date: string;
  start_time: string;
  end_time: string;
  exam_type: ExamType | null;
  week_start: string;
};

type ProfileLite = {
  full_name: string | null;
  email: string | null;
  phone: string | null;
  wechat: string | null;
};

type Reservation = {
  id: string;
  slot_id: string;
  student_id: string;
  topic: Topic;
  exam_type: ExamType;
  status: "active" | "cancelled";
  slot_date: string;
  profiles: ProfileLite | null;
};

type Student = {
  id: string;
  full_name: string | null;
  wechat: string | null;
  email: string | null;
};

type PanelState =
  | { mode: "add"; slot: SlotRow }
  | { mode: "edit"; slot: SlotRow; reservation: Reservation };

function shiftKey(dayKey: string, days: number): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function labelForKey(dayKey: string): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  return dayLabel(new Date(Date.UTC(y, m - 1, d, 12)));
}

function clock(value: string): string {
  return value.slice(0, 5);
}

function friendlyError(message: string, md: (typeof manageDictionaries)["en"]): string {
  if (/one_active_per_slot/i.test(message)) return md.resvErrSlotTaken;
  if (/one_active_per_student_per_day/i.test(message)) return md.resvErrStudentDayTaken;
  if (/exam_type/i.test(message)) return md.resvErrExamTypeRequired;
  return message || md.resvErrGeneric;
}

export function AdminReservationCalendar() {
  const { locale } = useLanguage();
  const md = manageDictionaries[locale];
  const rd = reservationDictionaries[locale];
  // The week students are currently booking, anchored to the calendar "now"
  // (which honours NEXT_PUBLIC_TEST_NOW from .env), is the default. Admins can
  // navigate to other weeks; the data effect below refetches whenever it changes.
  const minMonday = useMemo(() => currentWeekMondayKey(), []);
  const maxMonday = useMemo(() => shiftKey(minMonday, 7), [minMonday]);
  const defaultMonday = useMemo(() => nextTargetWeekMondayKey(), []);
  const [weekMonday, setWeekMonday] = useState<string>(defaultMonday);
  const [slots, setSlots] = useState<SlotRow[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loadedWeek, setLoadedWeek] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [panel, setPanel] = useState<PanelState | null>(null);

  const friday = useMemo(() => shiftKey(weekMonday, 4), [weekMonday]);
  // Loading is derived (no setState in the effect): the freshly-selected week
  // hasn't been loaded yet until the fetch below records it.
  const loading = loadedWeek !== weekMonday;

  const reload = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    // All setState happens after the first await, so the effect body never
    // updates state synchronously.
    (async () => {
      const supabase = createClient();
      const [slotRes, resvRes] = await Promise.all([
        supabase
          .from("time_slots")
          .select("id, slot_date, start_time, end_time, exam_type, week_start")
          .gte("slot_date", weekMonday)
          .lte("slot_date", friday)
          .order("slot_date")
          .order("start_time"),
        supabase
          .from("reservations")
          .select(
            "id, slot_id, student_id, topic, exam_type, status, slot_date, " +
              "profiles(full_name, email, phone, wechat)",
          )
          .gte("slot_date", weekMonday)
          .lte("slot_date", friday)
          .eq("status", "active"),
      ]);
      if (cancelled) return;

      if (slotRes.error || resvRes.error) {
        setError(slotRes.error?.message ?? resvRes.error?.message ?? md.resvErrGeneric);
      } else {
        setSlots((slotRes.data ?? []) as SlotRow[]);
        setReservations((resvRes.data ?? []) as unknown as Reservation[]);
        setError(null);
      }
      setLoadedWeek(weekMonday);
    })();
    return () => {
      cancelled = true;
    };
  }, [weekMonday, friday, refreshKey]);

  // Students list is independent of the selected week — load once.
  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("id, full_name, wechat, email")
      .eq("role", "student")
      .order("full_name")
      .then(({ data }) => setStudents((data ?? []) as Student[]));
  }, []);

  const reservationBySlot = useMemo(() => {
    const map = new Map<string, Reservation>();
    for (const r of reservations) map.set(r.slot_id, r);
    return map;
  }, [reservations]);

  const days = useMemo(() => {
    const grouped = new Map<string, SlotRow[]>();
    for (const slot of slots) {
      grouped.set(slot.slot_date, [...(grouped.get(slot.slot_date) ?? []), slot]);
    }
    // Always render Mon–Fri columns so empty days still show.
    return [0, 1, 2, 3, 4].map((offset) => {
      const dayKey = shiftKey(weekMonday, offset);
      return { dayKey, label: labelForKey(dayKey), slots: grouped.get(dayKey) ?? [] };
    });
  }, [slots, weekMonday]);

  const timeRows = useMemo(() => {
    if (!slots.length) return [];
    const starts = slots.map((s) => timeToMinutes(clock(s.start_time)));
    const ends = slots.map((s) => timeToMinutes(clock(s.end_time)));
    const min = Math.min(...starts);
    const max = Math.max(...ends);
    const rows: string[] = [];
    for (let cur = min; cur < max; cur += 30) rows.push(minutesToTime(cur));
    return rows;
  }, [slots]);

  const activeCount = reservations.length;
  const disablePrev = weekMonday <= minMonday;
  const disableNext = weekMonday >= maxMonday;

  const rangeLabel = `${labelForKey(weekMonday).replace(/^\w+,\s*/, "")} – ${labelForKey(friday).replace(/^\w+,\s*/, "")}`;

  return (
    <div className="admin-resv">
      <div className="admin-resv-bar">
        <div className="admin-resv-week">
          <p className="popover-kicker">
            {weekMonday === defaultMonday ? md.resvUpcomingWeek : md.resvViewingWeek}
          </p>
          <strong>{rangeLabel}</strong>
        </div>
        <nav className="week-nav" aria-label={rd.weekNavAria}>
          <button
            type="button"
            className="week-nav-btn"
            onClick={() => setWeekMonday((prev) => (prev <= minMonday ? minMonday : shiftKey(prev, -7)))}
            disabled={disablePrev}
            aria-label={rd.weekNavPrevAria}
          >
            {rd.weekNavPrev}
          </button>
          <button
            type="button"
            className="week-nav-btn"
            onClick={() => setWeekMonday((prev) => (prev >= maxMonday ? maxMonday : shiftKey(prev, 7)))}
            disabled={disableNext}
            aria-label={rd.weekNavNextAria}
          >
            {rd.weekNavNext}
          </button>
          {weekMonday !== defaultMonday && (
            <button
              type="button"
              className="week-nav-reset"
              onClick={() => setWeekMonday(defaultMonday)}
            >
              {rd.weekNavBackToCurrent}
            </button>
          )}
        </nav>
        <span className="admin-resv-count">
          {activeCount === 1
            ? md.resvCountSingular.replace("{n}", String(activeCount))
            : md.resvCountPlural.replace("{n}", String(activeCount))}
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="admin-empty-state">{md.resvLoadingWeek}</p>
      ) : !slots.length ? (
        <p className="admin-empty-state">{md.resvNoSlotsGenerated}</p>
      ) : (
        <div className="calendar-shell">
          <aside className="time-rail" aria-hidden="true">
            <span />
            {timeRows.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </aside>
          <div className="calendar-days">
            {days.map((day) => (
              <section className="calendar-day" key={day.dayKey}>
                <header className="calendar-day-head">
                  <span>{day.label.split(",")[0]}</span>
                  <strong>{day.label.split(",")[1]?.trim()}</strong>
                </header>
                <div className="calendar-slots">
                  {timeRows.map((t) => {
                    const slot = day.slots.find((s) => clock(s.start_time) === t);
                    if (!slot) {
                      return <div className="calendar-empty-slot" key={`${day.dayKey}-${t}`} />;
                    }
                    const reservation = reservationBySlot.get(slot.id);
                    const label = slot.exam_type ?? "TEF / TCF";
                    return (
                      <button
                        type="button"
                        key={slot.id}
                        className={`calendar-slot admin-slot ${reservation ? "is-reserved" : ""}`}
                        data-exam={reservation ? reservation.exam_type : slot.exam_type ?? "FLEX"}
                        onClick={() =>
                          setPanel(
                            reservation
                              ? { mode: "edit", slot, reservation }
                              : { mode: "add", slot },
                          )
                        }
                      >
                        <span className="slot-time">
                          {clock(slot.start_time)}–{clock(slot.end_time)}
                        </span>
                        {reservation ? (
                          <>
                            <span className="slot-type admin-slot-name">
                              {reservation.profiles?.full_name || md.resvUnknownStudent}
                            </span>
                            <span className="slot-status">
                              {reservation.exam_type} · {reservation.topic}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="slot-type">{label}</span>
                            <span className="admin-slot-open">{md.resvAddEntry}</span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {panel && (
        <ReservationPanel
          key={`${panel.mode}-${panel.slot.id}`}
          panel={panel}
          students={students}
          onClose={() => setPanel(null)}
          onSaved={() => {
            setPanel(null);
            reload();
          }}
        />
      )}
    </div>
  );
}

function ReservationPanel({
  panel,
  students,
  onClose,
  onSaved,
}: {
  panel: PanelState;
  students: Student[];
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const { locale } = useLanguage();
  const md = manageDictionaries[locale];
  const rd = reservationDictionaries[locale];
  const { slot } = panel;
  const flexible = slot.exam_type === null;
  const existing = panel.mode === "edit" ? panel.reservation : null;

  const [studentId, setStudentId] = useState<string>(existing?.student_id ?? "");
  const [studentQuery, setStudentQuery] = useState("");
  const [studentOpen, setStudentOpen] = useState(false);
  const [topic, setTopic] = useState<Topic>(existing?.topic ?? "Speaking");
  const [examType, setExamType] = useState<ExamType>(existing?.exam_type ?? slot.exam_type ?? "TEF");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const examValue = flexible ? examType : (slot.exam_type as ExamType);

  const studentLabel = (s: Student) =>
    `${s.full_name || "(no name)"}${s.wechat ? ` · ${s.wechat}` : ""}`;

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.full_name, s.wechat, s.email]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q))
    );
  }, [students, studentQuery]);

  async function save() {
    setError(null);
    if (panel.mode === "add" && !studentId) {
      setError(md.resvChooseStudentError);
      return;
    }
    setBusy(true);
    const supabase = createClient();

    if (panel.mode === "add") {
      const { error: insertError } = await supabase.from("reservations").insert({
        slot_id: slot.id,
        student_id: studentId,
        topic,
        exam_type: examValue,
      });
      if (insertError) {
        setError(friendlyError(insertError.message, md));
        setBusy(false);
        return;
      }
    } else {
      const { error: updateError } = await supabase
        .from("reservations")
        .update({ topic, exam_type: examValue })
        .eq("id", existing!.id);
      if (updateError) {
        setError(friendlyError(updateError.message, md));
        setBusy(false);
        return;
      }
    }
    setBusy(false);
    await onSaved();
  }

  async function remove() {
    if (!existing) return;
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("reservations")
      .delete()
      .eq("id", existing.id);
    if (deleteError) {
      setError(friendlyError(deleteError.message, md));
      setBusy(false);
      return;
    }
    setBusy(false);
    await onSaved();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="info-modal admin-resv-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-resv-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <p className="popover-kicker">
              {panel.mode === "add" ? md.resvAddReservation : md.resvEditReservationKicker}
            </p>
            <h2 id="admin-resv-title">
              {labelForKey(slot.slot_date)} · {clock(slot.start_time)}–{clock(slot.end_time)}
            </h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label={md.resvClose}>
            x
          </button>
        </div>

        {panel.mode === "edit" && existing && (
          <div className="admin-resv-identity">
            <p className="popover-kicker">{md.resvReservedBy}</p>
            <dl>
              <div>
                <dt>{md.resvNameLabel}</dt>
                <dd>{existing.profiles?.full_name || "—"}</dd>
              </div>
              <div>
                <dt>{md.resvWechatLabel}</dt>
                <dd>{existing.profiles?.wechat || "—"}</dd>
              </div>
              <div>
                <dt>{md.resvEmailLabel}</dt>
                <dd>{existing.profiles?.email || "—"}</dd>
              </div>
              <div>
                <dt>{md.resvPhoneLabel}</dt>
                <dd>{existing.profiles?.phone || "—"}</dd>
              </div>
            </dl>
          </div>
        )}

        <div className="admin-resv-fields">
          {panel.mode === "add" && (
            <div
              className="field compact-field student-combobox"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setStudentOpen(false);
                }
              }}
            >
              <span className="label">{md.resvStudentLabel}</span>
              <input
                type="text"
                className="input"
                role="combobox"
                aria-expanded={studentOpen}
                aria-autocomplete="list"
                placeholder={md.resvSelectStudentPlaceholder}
                value={studentQuery}
                onFocus={() => setStudentOpen(true)}
                onChange={(e) => {
                  setStudentQuery(e.target.value);
                  setStudentOpen(true);
                  if (studentId) setStudentId("");
                }}
              />
              <span
                className={`student-combobox-caret${studentOpen ? " is-open" : ""}`}
                aria-hidden="true"
              >
                ▾
              </span>
              {studentOpen && (
                <ul className="student-combobox-list" role="listbox">
                  {filteredStudents.length === 0 ? (
                    <li className="student-combobox-empty">{md.resvNoStudentsFound}</li>
                  ) : (
                    filteredStudents.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={studentId === s.id}
                          className={`student-combobox-option${
                            studentId === s.id ? " is-selected" : ""
                          }`}
                          onClick={() => {
                            setStudentId(s.id);
                            setStudentQuery(studentLabel(s));
                            setStudentOpen(false);
                          }}
                        >
                          {studentLabel(s)}
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              )}
            </div>
          )}

          <label className="field compact-field">
            <span className="label">{rd.gridTopicLabel}</span>
            <select className="input" value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>

          <label className="field compact-field">
            <span className="label">{rd.gridCourseLabel}</span>
            <select
              className="input"
              value={examValue}
              onChange={(e) => setExamType(e.target.value as ExamType)}
              disabled={!flexible}
            >
              {(flexible ? examTypes : [slot.exam_type as ExamType]).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>

        {error && <div className="alert alert-error compact-alert">{error}</div>}

        <div className="modal-actions admin-resv-actions">
          <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>
            {busy ? md.resvSaving : panel.mode === "add" ? md.resvAddReservation : md.resvSaveChanges}
          </button>
          {panel.mode === "edit" && (
            <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
              {md.resvDelete}
            </button>
          )}
          <button type="button" className="secondary-link modal-secondary" onClick={onClose}>
            {md.resvCancel}
          </button>
        </div>
      </div>
    </div>
  );
}
