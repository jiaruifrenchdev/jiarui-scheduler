"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { attendanceRecordDictionaries } from "./i18n/translations";
import type { Locale } from "./i18n/translations";

export type AttendanceRecordKind = "attendance" | "homework";

export type AttendanceRecordRow = {
  id: string;
  course_id: string;
  student_id: string;
  label: string;
  status: string;
  is_checked: boolean;
  recorded_by: string | null;
  recorded_at: string;
};

export type AttendanceRecordsByKind = Record<AttendanceRecordKind, AttendanceRecordRow[]>;

type Props = {
  locale: Locale;
  courseId: string;
  // Kinds that already have a table for this course — their checkbox is
  // disabled (can't be re-created) so admin can only add whichever kind is
  // still missing.
  existingKinds: AttendanceRecordKind[];
  onClose: () => void;
  onCreated: (records: AttendanceRecordsByKind) => void;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export function CreateAttendanceRecordModal({
  locale,
  courseId,
  existingKinds,
  onClose,
  onCreated,
}: Props) {
  const ar = attendanceRecordDictionaries[locale];
  const attendanceExists = existingKinds.includes("attendance");
  const homeworkExists = existingKinds.includes("homework");
  const [attendance, setAttendance] = useState(false);
  const [homework, setHomework] = useState(false);
  const [sessionCount, setSessionCount] = useState<"15" | "30">("15");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = (attendance && !attendanceExists) || (homework && !homeworkExists);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) {
      setError(ar.errorGeneric);
      setSubmitting(false);
      return;
    }

    const kinds: AttendanceRecordKind[] = [
      ...(attendance && !attendanceExists ? (["attendance"] as const) : []),
      ...(homework && !homeworkExists ? (["homework"] as const) : []),
    ];

    try {
      const response = await fetch(`${API_BASE}/admin/courses/${courseId}/records`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ kinds, session_count: Number(sessionCount) }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : ar.errorGeneric);
        setSubmitting(false);
        return;
      }

      const records: AttendanceRecordsByKind = await response.json();
      onCreated(records);
    } catch {
      setError(ar.errorGeneric);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-attendance-record-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <p className="popover-kicker">{ar.modalKicker}</p>
            <h2 id="create-attendance-record-title">{ar.modalTitle}</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label={ar.close}>
            x
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={attendance && !attendanceExists}
              disabled={attendanceExists}
              onChange={(event) => setAttendance(event.target.checked)}
            />
            {ar.attendanceLabel}
            {attendanceExists && <span className="checkbox-row-hint"> {ar.alreadyCreatedHint}</span>}
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={homework && !homeworkExists}
              disabled={homeworkExists}
              onChange={(event) => setHomework(event.target.checked)}
            />
            {ar.homeworkLabel}
            {homeworkExists && <span className="checkbox-row-hint"> {ar.alreadyCreatedHint}</span>}
          </label>

          <label className="field">
            <span className="label">{ar.sessionsLabel}</span>
            <select
              className="btn-plain"
              value={sessionCount}
              onChange={(event) => setSessionCount(event.target.value as "15" | "30")}
            >
              <option value="15">15</option>
              <option value="30">30</option>
            </select>
          </label>

          {error && <div className="alert alert-error compact-alert">{error}</div>}

          <div className="modal-actions create-course-actions">
            <button type="submit" className="btn-plain" disabled={!canSubmit || submitting}>
              {submitting ? ar.submittingButton : ar.submitButton}
            </button>
            <button type="button" className="btn-plain" onClick={onClose} disabled={submitting}>
              {ar.cancelButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
