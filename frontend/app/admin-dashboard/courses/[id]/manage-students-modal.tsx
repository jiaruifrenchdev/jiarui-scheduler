"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { manageStudentsDictionaries } from "../../../i18n/translations";
import type { Locale } from "../../../i18n/translations";
import { EditIcon } from "../../../edit-icon";

type Props = {
  locale: Locale;
  courseId: string;
  onClose: () => void;
  onChanged: () => void;
};

type Student = {
  id: string;
  full_name: string | null;
  email: string | null;
  is_guaranteed: boolean;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

async function getToken(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

export function ManageStudentsModal({ locale, courseId, onClose, onChanged }: Props) {
  const ms = manageStudentsDictionaries[locale];
  const [enrolled, setEnrolled] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [editingGuaranteeId, setEditingGuaranteeId] = useState<string | null>(null);
  const [savingGuaranteeId, setSavingGuaranteeId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const token = await getToken();
      if (!token) return;
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const [enrolledResponse, allResponse] = await Promise.all([
          fetch(`${API_BASE}/admin/courses/${courseId}/students`, { headers }),
          fetch(`${API_BASE}/admin/students`, { headers }),
        ]);
        if (!cancelled && enrolledResponse.ok) setEnrolled(await enrolledResponse.json());
        if (!cancelled && allResponse.ok) setAllStudents(await allResponse.json());
      } catch {
        // If this fails, both lists just stay empty.
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const enrolledIds = new Set(enrolled.map((student) => student.id));
  const availableStudents = allStudents.filter((student) => !enrolledIds.has(student.id));

  async function handleAdd() {
    if (!selectedStudentId) return;
    setAdding(true);
    setError(null);

    const token = await getToken();
    if (!token) {
      setError(ms.errorGeneric);
      setAdding(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/admin/courses/${courseId}/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ student_id: selectedStudentId }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : ms.errorGeneric);
        setAdding(false);
        return;
      }

      const added = allStudents.find((student) => student.id === selectedStudentId);
      if (added) setEnrolled((rows) => [...rows, added]);
      setSelectedStudentId("");
      setChanged(true);
    } catch {
      setError(ms.errorGeneric);
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(studentId: string) {
    setRemovingId(studentId);
    setError(null);

    const token = await getToken();
    if (!token) {
      setError(ms.errorGeneric);
      setRemovingId(null);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/admin/courses/${courseId}/students/${studentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : ms.errorGeneric);
        setRemovingId(null);
        return;
      }

      setEnrolled((rows) => rows.filter((student) => student.id !== studentId));
      setChanged(true);
    } catch {
      setError(ms.errorGeneric);
    } finally {
      setRemovingId(null);
    }
  }

  async function handleToggleGuarantee(studentId: string, isGuaranteed: boolean) {
    setSavingGuaranteeId(studentId);
    setError(null);

    const token = await getToken();
    if (!token) {
      setError(ms.errorGeneric);
      setSavingGuaranteeId(null);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/admin/students/${studentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_guaranteed: isGuaranteed }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : ms.errorGeneric);
        setSavingGuaranteeId(null);
        return;
      }

      setEnrolled((rows) =>
        rows.map((student) =>
          student.id === studentId ? { ...student, is_guaranteed: isGuaranteed } : student,
        ),
      );
      setChanged(true);
    } catch {
      setError(ms.errorGeneric);
    } finally {
      setSavingGuaranteeId(null);
    }
  }

  function handleClose() {
    if (changed) onChanged();
    onClose();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={handleClose}>
      <div
        className="info-modal admin-preview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-students-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <p className="popover-kicker">{ms.modalKicker}</p>
            <h2 id="manage-students-title">{ms.modalTitle}</h2>
          </div>
          <button type="button" className="modal-close" onClick={handleClose} aria-label={ms.close}>
            x
          </button>
        </div>

        <h3 className="manage-students-section-title">{ms.enrolledSectionTitle}</h3>
        {enrolled.length === 0 ? (
          <p>{ms.noStudents}</p>
        ) : (
          <ul className="admin-preview-list">
            {enrolled.map((student) => (
              <li key={student.id} className="manage-students-row">
                <div className="manage-students-row-main">
                  <span>{student.full_name ?? student.email ?? student.id}</span>
                  <div className="manage-students-row-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() =>
                        setEditingGuaranteeId((current) =>
                          current === student.id ? null : student.id,
                        )
                      }
                      aria-label={ms.editGuaranteeAriaLabel}
                    >
                      <EditIcon />
                    </button>
                    <button
                      type="button"
                      className="enrollment-remove-btn"
                      onClick={() => handleRemove(student.id)}
                      disabled={removingId === student.id}
                      aria-label={ms.removeAriaLabel}
                    >
                      ×
                    </button>
                  </div>
                </div>
                {editingGuaranteeId === student.id && (
                  <label className="guarantee-checkbox-row">
                    <input
                      type="checkbox"
                      checked={student.is_guaranteed}
                      disabled={savingGuaranteeId === student.id}
                      onChange={(event) => handleToggleGuarantee(student.id, event.target.checked)}
                    />
                    {ms.guaranteedLabel}
                  </label>
                )}
              </li>
            ))}
          </ul>
        )}

        <h3 className="manage-students-section-title">{ms.addSectionTitle}</h3>
        {availableStudents.length === 0 ? (
          <p>{ms.allEnrolledMessage}</p>
        ) : (
          <div className="manage-students-add-row">
            <select
              className="input"
              value={selectedStudentId}
              onChange={(event) => setSelectedStudentId(event.target.value)}
            >
              <option value="" disabled>
                {ms.studentPlaceholder}
              </option>
              {availableStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.full_name ?? student.email ?? student.id}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={adding || !selectedStudentId}
            >
              {adding ? ms.addingButton : ms.addButton}
            </button>
          </div>
        )}

        {error && <div className="alert alert-error compact-alert">{error}</div>}

        <div className="modal-actions create-course-actions">
          <button type="button" className="btn btn-primary" onClick={handleClose}>
            {ms.doneButton}
          </button>
        </div>
      </div>
    </div>
  );
}
