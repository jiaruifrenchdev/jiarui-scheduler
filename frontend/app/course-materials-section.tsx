"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { courseMaterialsDictionaries, courseDetailDictionaries } from "./i18n/translations";
import type { Locale } from "./i18n/translations";

type Material = {
  id: string;
  title: string;
  uploaded_at: string;
  download_url: string | null;
};

type Props = {
  locale: Locale;
  courseId: string;
  role: "admin" | "teacher" | "student";
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

async function getToken(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

export function CourseMaterialsSection({ locale, courseId, role }: Props) {
  const cd = courseDetailDictionaries[locale];
  const cm = courseMaterialsDictionaries[locale];
  const canUpload = role === "admin" || role === "teacher";
  const canDelete = role === "admin";
  const basePath =
    role === "student"
      ? `${API_BASE}/student/courses/${courseId}/materials`
      : `${API_BASE}/admin/courses/${courseId}/materials`;

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const token = await getToken();
      if (!token) return;
      try {
        const response = await fetch(basePath, { headers: { Authorization: `Bearer ${token}` } });
        if (!cancelled && response.ok) setMaterials(await response.json());
      } catch {
        // Leave the list empty if the request fails.
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [basePath]);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > MAX_UPLOAD_BYTES) {
      setError(cm.fileTooLarge);
      return;
    }

    setUploading(true);
    setError(null);

    const token = await getToken();
    if (!token) {
      setError(cm.errorGeneric);
      setUploading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch(basePath, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : cm.errorGeneric);
        return;
      }

      const created: Material = await response.json();
      setMaterials((rows) => [created, ...rows]);
    } catch {
      setError(cm.errorGeneric);
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(materialId: string) {
    setDeletingId(materialId);
    setError(null);

    const token = await getToken();
    if (!token) {
      setError(cm.errorGeneric);
      setDeletingId(null);
      return;
    }

    try {
      const response = await fetch(`${basePath}/${materialId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(typeof data?.detail === "string" ? data.detail : cm.errorGeneric);
        return;
      }

      setMaterials((rows) => rows.filter((material) => material.id !== materialId));
    } catch {
      setError(cm.errorGeneric);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="dashboard-courses">
      <h1>{cd.materialsTitle}</h1>

      {loading ? null : materials.length === 0 ? (
        <p>{cm.noMaterials}</p>
      ) : (
        <ul className="admin-preview-list">
          {materials.map((material) => (
            <li key={material.id} className="manage-students-row-main">
              {material.download_url ? (
                <a href={material.download_url} target="_blank" rel="noreferrer">
                  {material.title}
                </a>
              ) : (
                <span>{material.title}</span>
              )}
              {canDelete && (
                <button
                  type="button"
                  className="enrollment-remove-btn"
                  onClick={() => handleDelete(material.id)}
                  disabled={deletingId === material.id}
                  aria-label={cm.deleteAriaLabel}
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {canUpload && (
        <label
          className={`btn-plain course-materials-upload-btn${uploading ? " is-disabled" : ""}`}
        >
          {uploading ? cm.uploadingButton : cm.uploadButton}
          <input type="file" hidden onChange={handleUpload} disabled={uploading} />
        </label>
      )}

      {error && <div className="alert alert-error compact-alert">{error}</div>}
    </section>
  );
}
