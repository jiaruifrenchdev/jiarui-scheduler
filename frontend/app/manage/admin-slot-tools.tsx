"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../i18n/language-context";
import { manageDictionaries } from "../i18n/translations";
import { renderTemplate } from "../i18n/render-template";

type ActionKind = "generate" | "cleanup";

type GenerateWeek = {
  week_start: string;
  week_end: string;
  slots_count: number;
  exists: boolean;
};

type CleanupMonth = {
  month: string;
  slots_count: number;
};

type CleanupSlot = {
  id: string;
  slot_date: string;
  start_time: string;
  end_time: string;
  exam_type: string | null;
  week_start: string;
};

type PreviewState =
  | { type: "generate"; weeks: GenerateWeek[] }
  | { type: "cleanup"; cutoff: string; months: CleanupMonth[]; slots: CleanupSlot[]; slots_count: number };

type ActionResult = {
  ok: boolean;
  message: string;
};

export function AdminSlotTools() {
  const { locale } = useLanguage();
  const md = manageDictionaries[locale];
  const [loadingAction, setLoadingAction] = useState<ActionKind | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [result, setResult] = useState<ActionResult | null>(null);

  async function getToken() {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  }

  async function requestPreview(action: ActionKind) {
    setLoadingAction(action);
    setResult(null);

    const token = await getToken();
    if (!token) {
      setResult({ ok: false, message: md.toolsLoginAgain });
      setLoadingAction(null);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/admin/time-slots/${action}/preview`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setResult({ ok: false, message: data?.detail ?? md.toolsPreviewLoadFailed });
        return;
      }

      if (action === "generate") {
        setPreview({ type: "generate", weeks: data.weeks ?? [] });
      } else {
        setPreview({
          type: "cleanup",
          cutoff: data.cutoff,
          months: data.months ?? [],
          slots: data.slots ?? [],
          slots_count: data.slots_count ?? 0,
        });
      }
    } catch {
      setResult({ ok: false, message: md.toolsNetworkError });
    } finally {
      setLoadingAction(null);
    }
  }

  async function confirmAction(action: ActionKind) {
    setLoadingAction(action);
    setResult(null);

    const token = await getToken();
    if (!token) {
      setResult({ ok: false, message: md.toolsLoginAgain });
      setLoadingAction(null);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/admin/time-slots/${action}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setResult({ ok: false, message: data?.detail ?? md.toolsActionFailed });
        return;
      }

      setPreview(null);
      setResult(
        action === "generate"
          ? { ok: true, message: md.toolsGeneratedResult.replace("{n}", String(data.weeks_count)) }
          : { ok: true, message: md.toolsCleanedResult.replace("{n}", String(data.deleted_count)) },
      );
    } catch {
      setResult({ ok: false, message: md.toolsNetworkError });
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <div className="admin-tool-grid">
      <section className="admin-tool-card">
        <p className="popover-kicker">{md.toolsCsvKicker}</p>
        <h2>{md.toolsGenerateTitle}</h2>
        <p>{renderTemplate(md.toolsGenerateDesc)}</p>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => requestPreview("generate")}
          disabled={loadingAction !== null}
        >
          {loadingAction === "generate" ? md.toolsLoadingPreview : md.toolsPreviewGeneratedSlots}
        </button>
      </section>

      <section className="admin-tool-card danger-zone">
        <p className="popover-kicker">{md.toolsPastMonthsKicker}</p>
        <h2>{md.toolsCleanupTitle}</h2>
        <p>{md.toolsCleanupDesc}</p>
        <button
          className="btn btn-danger"
          type="button"
          onClick={() => requestPreview("cleanup")}
          disabled={loadingAction !== null}
        >
          {loadingAction === "cleanup" ? md.toolsLoadingPreview : md.toolsShowPastSlots}
        </button>
      </section>

      {result && (
        <div className={`alert ${result.ok ? "alert-success" : "alert-error"} admin-result`}>
          {result.message}
        </div>
      )}

      {preview && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setPreview(null)}>
          <div
            className="info-modal admin-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-preview-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <p className="popover-kicker">
                  {preview.type === "generate" ? md.toolsGenerationPreviewKicker : md.toolsCleanupPreviewKicker}
                </p>
                <h2 id="admin-preview-title">
                  {preview.type === "generate" ? md.toolsGeneratedWeeksTitle : md.toolsPastSlotsSafeTitle}
                </h2>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setPreview(null)}
                aria-label={md.resvClose}
              >
                x
              </button>
            </div>

            {preview.type === "generate" ? (
              <GeneratePreview weeks={preview.weeks} md={md} />
            ) : (
              <CleanupPreview preview={preview} md={md} />
            )}

            <div className="modal-actions admin-confirm-actions">
              <button
                type="button"
                className={preview.type === "generate" ? "btn btn-primary" : "btn btn-danger"}
                onClick={() => confirmAction(preview.type)}
                disabled={
                  loadingAction !== null ||
                  (preview.type === "generate" &&
                    !preview.weeks.some((week) => !week.exists))
                }
              >
                {loadingAction
                  ? md.toolsWorking
                  : preview.type === "generate"
                    ? preview.weeks.some((week) => !week.exists)
                      ? md.toolsConfirmGeneration
                      : md.toolsAllWeeksExist
                    : md.toolsConfirmCleanup}
              </button>
              <button
                type="button"
                className="secondary-link modal-secondary"
                onClick={() => setPreview(null)}
              >
                {md.resvCancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GeneratePreview({
  weeks,
  md,
}: {
  weeks: GenerateWeek[];
  md: (typeof manageDictionaries)["en"];
}) {
  if (!weeks.length) {
    return <p className="admin-empty-state">{md.toolsNoTargetWeeks}</p>;
  }

  const newCount = weeks.filter((week) => !week.exists).length;

  return (
    <>
      <p className="admin-preview-summary">
        {newCount > 0
          ? (newCount === 1 ? md.toolsNewWeeksSingular : md.toolsNewWeeksPlural).replace(
              "{n}",
              String(newCount),
            )
          : md.toolsAllWeeksExistNote}
      </p>
      <ul className="admin-preview-list">
        {weeks.map((week) => (
          <li
            key={week.week_start}
            className={week.exists ? "preview-week-exists" : undefined}
            data-exists={week.exists || undefined}
            title={week.exists ? md.toolsExistsTitle : undefined}
          >
            <span>{renderTemplate(md.toolsWeekOf, { week: week.week_start })}</span>
            {week.exists ? (
              <span className="exists-badge">{md.toolsAlreadyExists}</span>
            ) : (
              <span>{md.toolsSlotsCount.replace("{n}", String(week.slots_count))}</span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function CleanupPreview({
  preview,
  md,
}: {
  preview: Extract<PreviewState, { type: "cleanup" }>;
  md: (typeof manageDictionaries)["en"];
}) {
  if (!preview.slots_count) {
    return <p className="admin-empty-state">{md.toolsNoPastSlots.replace("{cutoff}", preview.cutoff)}</p>;
  }

  return (
    <>
      <div className="cleanup-summary">
        {renderTemplate(md.toolsSlotRowsBefore, {
          n: String(preview.slots_count),
          cutoff: preview.cutoff,
        })}
      </div>
      <ul className="admin-preview-list">
        {preview.months.map((month) => (
          <li key={month.month}>
            <span>{renderTemplate(md.toolsMonthLabel, { month: month.month })}</span>
            <span>{md.toolsSlotsCount.replace("{n}", String(month.slots_count))}</span>
          </li>
        ))}
      </ul>
      <div className="cleanup-slot-table">
        {preview.slots.slice(0, 60).map((slot) => (
          <div key={slot.id}>
            <span>{slot.slot_date}</span>
            <span>
              {slot.start_time.slice(0, 5)}-{slot.end_time.slice(0, 5)}
            </span>
            <span>{slot.exam_type ?? "FLEX"}</span>
          </div>
        ))}
      </div>
      {preview.slots.length > 60 && <p className="admin-empty-state">{md.toolsShowingFirst60}</p>}
    </>
  );
}
