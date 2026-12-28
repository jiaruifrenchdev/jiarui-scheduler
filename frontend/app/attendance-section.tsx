"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { courseDetailDictionaries, attendanceRecordDictionaries } from "./i18n/translations";
import type { Locale } from "./i18n/translations";
import {
  CreateAttendanceRecordModal,
  type AttendanceRecordKind,
  type AttendanceRecordRow,
  type AttendanceRecordsByKind,
} from "./create-attendance-record-modal";
import { DeleteAttendanceTableModal } from "./delete-attendance-table-modal";

type Student = {
  id: string;
  full_name: string | null;
  preferred_name: string | null;
  email: string | null;
};

type Props = {
  locale: Locale;
  courseId: string;
  students: Student[];
  // Admin can create/delete the whole table; teachers only record
  // attendance/homework against the table admin already created — both
  // read and edit the exact same rows for a course.
  role: "admin" | "teacher";
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
const KIND_ORDER: AttendanceRecordKind[] = ["attendance", "homework"];
const EMPTY_RECORDS: AttendanceRecordsByKind = { attendance: [], homework: [] };

async function getToken(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

function studentDisplayName(student: Student): string {
  return student.preferred_name || student.full_name || student.email || student.id;
}

// `label` is free text set by the backend ("Class 01", "Homework 01", ...) —
// pull the trailing session number back out of it so the grid can key rows
// by number and show a localized "Class {n}" header instead of the raw
// (always-English) label.
function sessionNumber(label: string): number {
  const match = label.match(/(\d+)\s*$/);
  return match ? parseInt(match[1], 10) : 0;
}

export function AttendanceSection({ locale, courseId, students, role }: Props) {
  const cd = courseDetailDictionaries[locale];
  const ar = attendanceRecordDictionaries[locale];
  const canManage = role === "admin";
  const basePath = `${API_BASE}/admin/courses/${courseId}/records`;

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<AttendanceRecordsByKind>(EMPTY_RECORDS);
  const [activeKind, setActiveKind] = useState<AttendanceRecordKind>("attendance");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const token = await getToken();
      if (!token) return;
      try {
        const response = await fetch(basePath, { headers: { Authorization: `Bearer ${token}` } });
        if (!cancelled && response.ok) {
          const data: AttendanceRecordsByKind = await response.json();
          setRecords(data);
          const firstKindWithRows = KIND_ORDER.find((kind) => data[kind]?.length);
          if (firstKindWithRows) setActiveKind(firstKindWithRows);
        }
      } catch {
        // Leave the grid empty (and the "Create a record" button shown) if this fails.
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [basePath]);

  // Which kinds actually have rows — decides whether the tab nav bar shows
  // (only when both attendance and homework were created) and which session
  // numbers to render (the highest one across whichever kind(s) exist).
  const kindsWithRows = KIND_ORDER.filter((kind) => records[kind].length > 0);
  const hasAnyRecords = kindsWithRows.length > 0;
  // Whether there's still a kind (attendance or homework) that hasn't been
  // created yet for this course — admin can keep adding the other one even
  // after the first table exists.
  const canCreateMore = kindsWithRows.length < KIND_ORDER.length;
  const sessionCount = hasAnyRecords
    ? Math.max(...kindsWithRows.flatMap((kind) => records[kind].map((row) => sessionNumber(row.label))))
    : 0;

  function handleCreated(created: AttendanceRecordsByKind) {
    setRecords(created);
    const firstKindWithRows = KIND_ORDER.find((kind) => created[kind]?.length);
    if (firstKindWithRows) setActiveKind(firstKindWithRows);
    setShowCreateModal(false);
  }

  function handleDeleted() {
    const deletedKind = activeKind;
    setRecords((prev) => ({ ...prev, [deletedKind]: [] }));
    // If the kind we just cleared was the one showing, fall back to
    // whichever kind still has rows (there's nothing left to switch to if
    // that was the only one — the "Create a record" button reappears).
    const remainingKind = KIND_ORDER.find((kind) => kind !== deletedKind && records[kind].length > 0);
    if (remainingKind) setActiveKind(remainingKind);
    setShowDeleteModal(false);
  }

  async function handleToggle(row: AttendanceRecordRow, nextChecked: boolean) {
    setTogglingId(row.id);
    setError(null);

    // Optimistic update — flipped back below if the request fails.
    setRecords((prev) => ({
      ...prev,
      [activeKind]: prev[activeKind].map((item) =>
        item.id === row.id ? { ...item, is_checked: nextChecked } : item,
      ),
    }));

    const token = await getToken();
    if (!token) {
      setError(ar.errorGeneric);
      setTogglingId(null);
      return;
    }

    function revert() {
      setRecords((prev) => ({
        ...prev,
        [activeKind]: prev[activeKind].map((item) =>
          item.id === row.id ? { ...item, is_checked: !nextChecked } : item,
        ),
      }));
    }

    try {
      const response = await fetch(`${basePath}/${activeKind}/${row.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_checked: nextChecked }),
      });

      if (!response.ok) {
        revert();
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : ar.errorGeneric);
      }
    } catch {
      revert();
      setError(ar.errorGeneric);
    } finally {
      setTogglingId(null);
    }
  }

  const activeRows = records[activeKind];
  const rowByStudentAndClass = new Map<string, AttendanceRecordRow>();
  for (const row of activeRows) {
    rowByStudentAndClass.set(`${row.student_id}:${sessionNumber(row.label)}`, row);
  }
  const classNumbers = Array.from({ length: sessionCount }, (_, index) => index + 1);
  const rowLabelTemplate = activeKind === "homework" ? ar.homeworkRowLabel : ar.classRowLabel;

  return (
    <section className="dashboard-courses">
      <h1>{cd.attandanceTitle}</h1>

      {loading ? null : hasAnyRecords ? (
        <>
          {canManage && (
            <div className="attendance-table-header">
              {canCreateMore && (
                <button type="button" className="btn-plain" onClick={() => setShowCreateModal(true)}>
                  {ar.addButton}
                </button>
              )}
              <button type="button" className="btn-plain" onClick={() => setShowDeleteModal(true)}>
                {ar.deleteTableButton}
              </button>
            </div>
          )}

          {kindsWithRows.length >= 1 && (
            <div className="attendance-tabs">
              {kindsWithRows.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className={`btn-plain${activeKind === kind ? " is-active" : ""}`}
                  onClick={() => setActiveKind(kind)}
                >
                  {kind === "attendance" ? ar.attendanceLabel : ar.homeworkLabel}
                </button>
              ))}
            </div>
          )}

          <div className="attendance-table-wrap">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th></th>
                  {students.map((student) => (
                    <th key={student.id}>{studentDisplayName(student)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {classNumbers.map((classNumber) => (
                  <tr key={classNumber}>
                    <th>{rowLabelTemplate.replace("{n}", String(classNumber).padStart(2, "0"))}</th>
                    {students.map((student) => {
                      const row = rowByStudentAndClass.get(`${student.id}:${classNumber}`);
                      return (
                        <td key={student.id}>
                          {row && (
                            <input
                              type="checkbox"
                              checked={row.is_checked}
                              disabled={togglingId === row.id}
                              onChange={(event) => handleToggle(row, event.target.checked)}
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <p>{cd.comingSoon}</p>
          {canManage && (
            <p>
              <button type="button" className="btn-plain" onClick={() => setShowCreateModal(true)}>
                {ar.addButton}
              </button>
            </p>
          )}
        </>
      )}

      {error && <div className="alert alert-error compact-alert">{error}</div>}

      {showCreateModal && (
        <CreateAttendanceRecordModal
          locale={locale}
          courseId={courseId}
          existingKinds={kindsWithRows}
          onClose={() => setShowCreateModal(false)}
          onCreated={handleCreated}
        />
      )}

      {showDeleteModal && (
        <DeleteAttendanceTableModal
          locale={locale}
          courseId={courseId}
          kind={activeKind}
          onClose={() => setShowDeleteModal(false)}
          onDeleted={handleDeleted}
        />
      )}
    </section>
  );
}
