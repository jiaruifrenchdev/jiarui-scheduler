"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { attendanceRecordDictionaries } from "./i18n/translations";
import type { Locale } from "./i18n/translations";
import type { AttendanceRecordKind } from "./create-attendance-record-modal";

type Props = {
  locale: Locale;
  courseId: string;
  kind: AttendanceRecordKind;
  onClose: () => void;
  onDeleted: () => void;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export function DeleteAttendanceTableModal({ locale, courseId, kind, onClose, onDeleted }: Props) {
  const ar = attendanceRecordDictionaries[locale];
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kindLabel = kind === "attendance" ? ar.attendanceLabel : ar.homeworkLabel;

  async function handleDelete() {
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

    try {
      const response = await fetch(`${API_BASE}/admin/courses/${courseId}/records/${kind}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : ar.errorGeneric);
        setSubmitting(false);
        return;
      }
    } catch {
      setError(ar.errorGeneric);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onDeleted();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-attendance-table-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="delete-attendance-table-title">{ar.deleteModalTitle}</h2>
        </div>

        <p>
          {ar.deleteModalBodyPrefix}
          <strong>{kindLabel}</strong>
          {ar.deleteModalBodySuffix}
        </p>

        {error && <div className="alert alert-error compact-alert">{error}</div>}

        <div className="modal-actions create-course-actions">
          <button type="button" className="btn-plain" onClick={handleDelete} disabled={submitting}>
            {submitting ? ar.deletingButton : ar.deleteButton}
          </button>
          <button type="button" className="btn-plain" onClick={onClose} disabled={submitting}>
            {ar.cancelButton}
          </button>
        </div>
      </div>
    </div>
  );
}
