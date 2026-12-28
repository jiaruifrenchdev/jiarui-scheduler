"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { examTypes, type ExamType } from "../calendar-data";
import { createCourseDictionaries } from "../i18n/translations";
import type { Locale } from "../i18n/translations";

type Props = {
  locale: Locale;
  onClose: () => void;
  onCreated: () => void;
};

type Teacher = {
  id: string;
  full_name: string | null;
};

// Course-type category per option index (positionally aligned with
// `createCourseDictionaries[locale].courseTypeOptions` in every locale — see
// backend/app/courses.py for the server-side copy of this same rule).
// "session" (一期/二期/三期, Session 1/2/3) is TEF-only; disabled for TCF.
// "level" (A1, A2) is TCF-only; disabled for TEF. "sprint" has no restriction.
const COURSE_TYPE_CATEGORIES = [
  "session",
  "session",
  "session",
  "level",
  "level",
  "sprint",
  "sprint",
  "sprint",
] as const;

function isCourseTypeDisabled(examType: ExamType | "", index: number): boolean {
  const category = COURSE_TYPE_CATEGORIES[index];
  if (examType === "TCF") return category === "session";
  if (examType === "TEF") return category === "level";
  return false;
}

// Class schedule field — temporarily disabled, not currently rendered. Kept
// here to resume later.
/*
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
type Weekday = (typeof WEEKDAYS)[number];

type ScheduleRow = {
  id: string;
  days: Weekday[];
  text: string;
};

function emptyRow(id: string): ScheduleRow {
  return { id, days: [], text: "" };
}

function serializeSchedule(rows: ScheduleRow[]): string | null {
  const parts = rows
    .filter((row) => row.days.length > 0 || row.text.trim())
    .map((row) => [row.days.join(","), row.text.trim()].filter(Boolean).join(" "));
  return parts.length > 0 ? parts.join("; ") : null;
}
*/

export function CreateCourseModal({ locale, onClose, onCreated }: Props) {
  const cc = createCourseDictionaries[locale];
  const [examType, setExamType] = useState<ExamType | "">("");
  const [courseType, setCourseType] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [startDate, setStartDate] = useState("");
  // const [scheduleRows, setScheduleRows] = useState<ScheduleRow[]>([emptyRow("row-0")]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTeachers() {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) return;

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/admin/teachers`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (response.ok && !cancelled) {
          setTeachers(await response.json());
        }
      } catch {
        // If this fails, the dropdown just stays empty — teacher stays optional.
      }
    }

    loadTeachers();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleExamTypeChange(value: ExamType) {
    setExamType(value);
    // Clear the course type if it's no longer valid for the newly selected exam type.
    const index = cc.courseTypeOptions.indexOf(courseType);
    if (index !== -1 && isCourseTypeDisabled(value, index)) {
      setCourseType("");
    }
  }

  /*
  function toggleDay(rowId: string, day: Weekday) {
    setScheduleRows((rows) =>
      rows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              days: row.days.includes(day)
                ? row.days.filter((d) => d !== day)
                : [...row.days, day],
            }
          : row,
      ),
    );
  }

  function updateRowText(rowId: string, text: string) {
    setScheduleRows((rows) => rows.map((row) => (row.id === rowId ? { ...row, text } : row)));
  }

  function addRow() {
    setScheduleRows((rows) => [...rows, emptyRow(`row-${rows.length}-${Date.now()}`)]);
  }
  */

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) {
      setError(cc.errorGeneric);
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/admin/courses`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            exam_type: examType,
            course_type: courseType,
            start_date: startDate,
            teacher_id: teacherId || null,
          }),
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(response.status === 409 ? cc.errorDuplicateName : data?.detail ?? cc.errorGeneric);
        setSubmitting(false);
        return;
      }
    } catch {
      setError(cc.errorGeneric);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onCreated();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-course-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <p className="popover-kicker">{cc.modalKicker}</p>
            <h2 id="create-course-title">{cc.modalTitle}</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label={cc.close}>
            x
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="field">
            <span className="label">{cc.examTypeLabel}</span>
            <select
              className="btn-plain"
              required
              value={examType}
              onChange={(event) => handleExamTypeChange(event.target.value as ExamType)}
            >
              <option value="" disabled>
                {cc.examTypePlaceholder}
              </option>
              {examTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="label">{cc.courseTypeLabel}</span>
            <select
              className="btn-plain"
              required
              value={courseType}
              onChange={(event) => setCourseType(event.target.value)}
            >
              <option value="" disabled>
                {cc.courseTypePlaceholder}
              </option>
              {cc.courseTypeOptions.map((option, index) => (
                <option key={option} value={option} disabled={isCourseTypeDisabled(examType, index)}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="label">{cc.teacherLabel}</span>
            <select
              className="btn-plain"
              value={teacherId}
              onChange={(event) => setTeacherId(event.target.value)}
            >
              <option value="">{cc.teacherPlaceholder}</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.full_name ?? teacher.id}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="label">{cc.startDateLabel}</span>
            <input
              className="btn-plain"
              type="date"
              required
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          {/*
          <div className="field">
            <span className="label">{cc.scheduleLabel}</span>
            {scheduleRows.map((row, index) => (
              <div className="schedule-row" key={row.id}>
                <div className="weekday-toggle-group">
                  {WEEKDAYS.map((day, dayIndex) => (
                    <button
                      key={day}
                      type="button"
                      className={`weekday-toggle${row.days.includes(day) ? " is-selected" : ""}`}
                      onClick={() => toggleDay(row.id, day)}
                    >
                      {cc.weekdayLabels[dayIndex]}
                    </button>
                  ))}
                </div>
                <input
                  className="input schedule-row-text"
                  type="text"
                  placeholder={cc.schedulePlaceholder}
                  value={row.text}
                  onChange={(event) => updateRowText(row.id, event.target.value)}
                />
                {index === scheduleRows.length - 1 && (
                  <button
                    type="button"
                    className="schedule-add-row"
                    onClick={addRow}
                    aria-label={cc.addScheduleRow}
                  >
                    +
                  </button>
                )}
              </div>
            ))}
          </div>
          */}

          {error && <div className="alert alert-error compact-alert">{error}</div>}

          <div className="modal-actions create-course-actions">
            <button type="submit" className="btn-plain" disabled={submitting}>
              {submitting ? cc.submittingButton : cc.submitButton}
            </button>
            <button type="button" className="btn-plain" onClick={onClose}>
              {cc.cancelButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
