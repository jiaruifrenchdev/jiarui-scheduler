"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { createClient } from "@/lib/supabase/client";

export type AccountProfile = {
  full_name: string | null;
  preferred_name: string | null;
  email: string | null;
  phone: string | null;
  wechat: string | null;
};

export type AccountMenuLabels = {
  loggedInAs: string;
  viewFullInfo: string;
  signOut: string;
  signingOut: string;
  infoKicker: string;
  infoTitle: string;
  wechatIdLabel: string;
  fullNameLabel: string;
  emailLabel: string;
  notProvided: string;
  wrongInfoNote: string;
  updateInfo: string;
};

const DEFAULT_LABELS: AccountMenuLabels = {
  loggedInAs: "Logged in as:",
  viewFullInfo: "View full information",
  signOut: "Sign out",
  signingOut: "Signing out...",
  infoKicker: "User information",
  infoTitle: "Information that will be used for reservations",
  wechatIdLabel: "WeChat ID",
  fullNameLabel: "Full name",
  emailLabel: "Email address",
  notProvided: "Not provided",
  wrongInfoNote: "Something is wrong?",
  updateInfo: "Update information",
};

type Props = {
  profile: AccountProfile;
  fallbackEmail?: string | null;
  labels?: Partial<AccountMenuLabels>;
  // Students can set a preferred name (PROJECT_SPEC registration flow); admin
  // and teacher accounts don't have that concept, so they always show
  // full_name regardless of what's in profile.preferred_name.
  showPreferredName?: boolean;
};

export function AccountMenu({ profile, fallbackEmail, labels, showPreferredName = false }: Props) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const preferredName = showPreferredName ? profile.preferred_name : null;
  const displayName = preferredName || profile.full_name || fallbackEmail || "Student";

  async function signOut() {
    setLoading(true);
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="account-menu">
      <div className="account-mini">
        <span>{t.loggedInAs}</span>
        <strong>{displayName}</strong>
      </div>
      <div className="account-actions">
        <button
          type="button"
          className="account-button account-info-trigger"
          onClick={() => setOpen(true)}
        >
          {t.viewFullInfo}
        </button>
        <button
          type="button"
          className="btn btn-primary account-button"
          onClick={signOut}
          disabled={loading}
        >
          {loading ? t.signingOut : t.signOut}
        </button>
      </div>

      {open && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setOpen(false)}>
          <div
            className="info-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reservation-info-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <p className="popover-kicker">{t.infoKicker}</p>
                <h2 id="reservation-info-title">{t.infoTitle}</h2>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                x
              </button>
            </div>

            <dl className="info-list">
              <div>
                <dt>{t.wechatIdLabel}</dt>
                <dd>{profile.wechat || t.notProvided}</dd>
              </div>
              <div>
                <dt>{t.fullNameLabel}</dt>
                <dd>
                  {profile.full_name
                    ? preferredName
                      ? `${profile.full_name}（${preferredName}）`
                      : profile.full_name
                    : preferredName || t.notProvided}
                </dd>
              </div>
              <div>
                <dt>{t.emailLabel}</dt>
                <dd>{profile.email || fallbackEmail || t.notProvided}</dd>
              </div>
            </dl>

            <div className="modal-actions">
              <span className="wrong-info-note">{t.wrongInfoNote}</span>
              <Link href="/account" className="btn btn-primary">
                {t.updateInfo}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
