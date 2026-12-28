"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { addTeacherDictionaries } from "../../../i18n/translations";
import type { Locale } from "../../../i18n/translations";

type Props = {
  locale: Locale;
  courseId: string;
  onClose: () => void;
  onAssigned: () => void;
};

type Teacher = {
  id: string;
  full_name: string | null;
};

export function AddTeacherModal({ locale, courseId, onClose, onAssigned }: Props) {
  const at = addTeacherDictionaries[locale];
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [teacherId, setTeacherId] = useState("");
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
        // If this fails, the dropdown just stays empty.
      }
    }

    loadTeachers();
    return () => {
      cancelled = true;
    };
  }, []);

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
      setError(at.errorGeneric);
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/admin/courses/${courseId}/teacher`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ teacher_id: teacherId }),
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : at.errorGeneric);
        setSubmitting(false);
        return;
      }
    } catch {
      setError(at.errorGeneric);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onAssigned();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-teacher-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <p className="popover-kicker">{at.modalKicker}</p>
            <h2 id="add-teacher-title">{at.modalTitle}</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label={at.close}>
            x
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="field">
            <span className="label">{at.teacherLabel}</span>
            <select
              className="btn-plain"
              required
              value={teacherId}
              onChange={(event) => setTeacherId(event.target.value)}
            >
              <option value="" disabled>
                {at.teacherPlaceholder}
              </option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.full_name ?? teacher.id}
                </option>
              ))}
            </select>
          </label>

          {error && <div className="alert alert-error compact-alert">{error}</div>}

          <div className="modal-actions create-course-actions">
            <button type="submit" className="btn-plain" disabled={submitting}>
              {submitting ? at.submittingButton : at.submitButton}
            </button>
            <button type="button" className="btn-plain" onClick={onClose}>
              {at.cancelButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
