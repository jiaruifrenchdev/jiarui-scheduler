"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { removeTeacherDictionaries } from "../../../i18n/translations";
import type { Locale } from "../../../i18n/translations";

type Props = {
  locale: Locale;
  courseId: string;
  slot: "teacher" | "co_teacher";
  teacherName: string;
  onClose: () => void;
  onRemoved: () => void;
};

export function RemoveTeacherModal({ locale, courseId, slot, teacherName, onClose, onRemoved }: Props) {
  const rt = removeTeacherDictionaries[locale];
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) {
      setError(rt.errorGeneric);
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/admin/courses/${courseId}/teachers/${slot}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : rt.errorGeneric);
        setSubmitting(false);
        return;
      }
    } catch {
      setError(rt.errorGeneric);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onRemoved();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="remove-teacher-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="remove-teacher-title">{rt.modalTitle}</h2>
        </div>

        <p>
          {rt.bodyPrefix}
          <strong>{teacherName}</strong>
          {rt.bodySuffix}
        </p>

        {error && <div className="alert alert-error compact-alert">{error}</div>}

        <div className="modal-actions create-course-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDelete}
            disabled={submitting}
          >
            {submitting ? rt.deletingButton : rt.deleteButton}
          </button>
          <button type="button" className="secondary-link modal-secondary" onClick={onClose}>
            {rt.cancelButton}
          </button>
        </div>
      </div>
    </div>
  );
}
