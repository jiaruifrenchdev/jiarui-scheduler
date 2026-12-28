"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { BrandHeader } from "../brand-header";
import { EyeIcon, EyeOffIcon } from "../eye-icons";
import { LanguageProvider, useLanguage } from "../i18n/language-context";
import { LanguageSwitcher } from "../language-switcher";
import { registerDictionaries } from "../i18n/translations";

type FieldErrors = Partial<
  Record<"email" | "firstName" | "lastName" | "phone" | "wechat" | "password" | "confirm", string>
>;

const WECHAT_ID_REGEX = /^[A-Za-z][A-Za-z0-9_-]{5,19}$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function hasChineseCharacters(value: string) {
  return /[㐀-䶿一-鿿]/.test(value);
}

function isValidWeChatId(value: string) {
  return WECHAT_ID_REGEX.test(value);
}

function isValidEmail(value: string) {
  return EMAIL_REGEX.test(value);
}

export default function RegisterPage() {
  return (
    <LanguageProvider>
      <RegisterForm />
    </LanguageProvider>
  );
}

function RegisterForm() {
  const { locale } = useLanguage();
  const t = registerDictionaries[locale];

  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    preferredName: "",
    phone: "",
    wechat: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const update =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextValue = e.target.value;
      setForm((f) => ({ ...f, [key]: nextValue }));

      if (key === "wechat") {
        const trimmed = nextValue.trim();
        setErrors((prev) => ({
          ...prev,
          wechat: trimmed
            ? hasChineseCharacters(trimmed) || !isValidWeChatId(trimmed)
              ? t.errors.wechatInvalid
              : undefined
            : undefined,
        }));
      }

      if (key === "email") {
        const trimmed = nextValue.trim();
        setErrors((prev) => ({
          ...prev,
          email: trimmed ? (!isValidEmail(trimmed) ? t.errors.emailInvalid : undefined) : undefined,
        }));
      }
    };

  function validate(): FieldErrors {
    const e: FieldErrors = {};
    const emailValue = form.email.trim();
    if (!emailValue) e.email = t.errors.emailRequired;
    else if (!isValidEmail(emailValue)) e.email = t.errors.emailInvalid;
    if (!form.firstName.trim()) e.firstName = t.errors.firstNameRequired;
    if (!form.lastName.trim()) e.lastName = t.errors.lastNameRequired;
    if (!form.phone.trim()) e.phone = t.errors.phoneRequired;
    const wechatValue = form.wechat.trim();
    if (!wechatValue) e.wechat = t.errors.wechatRequired;
    else if (hasChineseCharacters(wechatValue) || !isValidWeChatId(wechatValue))
      e.wechat = t.errors.wechatInvalid;
    if (form.password.length < 8) e.password = t.errors.passwordTooShort;
    if (form.confirm !== form.password) e.confirm = t.errors.passwordMismatch;
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setGeneralError(null);
    const v = validate();
    if (Object.keys(v).length) {
      setErrors(v);
      return;
    }
    setErrors({});
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: form.email.trim(),
            password: form.password,
            full_name: `${form.firstName.trim()} ${form.lastName.trim()}`,
            phone: form.phone.trim(),
            wechat: form.wechat.trim(),
            preferred_name: form.preferredName.trim() || null,
          }),
        },
      );

      const body = await response.json().catch(() => null);
      if (response.status === 409 && body?.detail) {
        const c = body.detail;
        setErrors({
          email: c.email_taken ? t.errors.emailTaken : undefined,
          phone: c.phone_taken ? t.errors.phoneTaken : undefined,
          wechat: c.wechat_taken ? t.errors.wechatTaken : undefined,
        });
        return;
      }

      if (!response.ok) {
        setGeneralError(typeof body?.detail === "string" ? body.detail : t.errors.createFailed);
        return;
      }

      setDone(true);
    } catch {
      setGeneralError(t.errors.networkError);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <main className="auth-wrap">
        <div className="card">
          <LanguageSwitcher />
          <BrandHeader />
          <h1 className="card-title">{t.doneTitle}</h1>
          <p className="card-sub">
            {t.doneBodyPrefix}
            <strong>{form.email}</strong>
            {t.doneBodySuffix}
          </p>
          <Link href="/login" className="btn btn-primary">
            {t.goToLogin}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-wrap">
      <form className="card card-wide" onSubmit={onSubmit} noValidate>
        <LanguageSwitcher />
        <BrandHeader />
        <h1 className="card-title">{t.title}</h1>
        <p className="card-sub">{t.subtitle}</p>

        <div className="owl-note" role="note">
          <Image
            src="/logo.png"
            alt=""
            width={44}
            height={44}
            className="owl-note-avatar"
            aria-hidden="true"
          />
          <div className="owl-note-bubble">
            <p className="owl-note-head">{t.owlKicker}</p>
            <ul className="owl-note-list">
              <li>
                {t.owlBullet1Prefix}
                <strong>{t.owlBullet1Strong}</strong>
                {t.owlBullet1Suffix}
              </li>
              <li>
                {t.owlBullet2Prefix}
                <strong>{t.owlBullet2Strong}</strong>
                {t.owlBullet2Suffix}
              </li>
            </ul>
          </div>
        </div>

        {generalError && <div className="alert alert-error">{generalError}</div>}

        <div className="field-grid">
          <div className="field-row">
            <Field
              label={t.firstNameLabel}
              value={form.firstName}
              onChange={update("firstName")}
              error={errors.firstName}
              placeholder={t.namePlaceholder}
              autoComplete="given-name"
            />
            <Field
              label={t.lastNameLabel}
              value={form.lastName}
              onChange={update("lastName")}
              error={errors.lastName}
              placeholder={t.namePlaceholder}
              autoComplete="family-name"
            />
            <Field
              label={t.preferredNameLabel}
              value={form.preferredName}
              onChange={update("preferredName")}
              placeholder={t.preferredNamePlaceholder}
              autoComplete="nickname"
            />
            <Field
              label={t.phoneLabel}
              value={form.phone}
              onChange={update("phone")}
              error={errors.phone}
              placeholder={t.phonePlaceholder}
              autoComplete="tel"
            />
          </div>
          <div className="field-row">
            <Field
              label={t.emailLabel}
              type="email"
              value={form.email}
              onChange={update("email")}
              error={errors.email}
              placeholder={t.emailPlaceholder}
              autoComplete="email"
            />
            <Field
              label={t.wechatLabel}
              value={form.wechat}
              onChange={update("wechat")}
              error={errors.wechat}
              placeholder={t.wechatPlaceholder}
              autoComplete="username"
            />
          </div>
          <Field
            label={t.passwordLabel}
            type="password"
            value={form.password}
            onChange={update("password")}
            error={errors.password}
            placeholder={t.passwordPlaceholder}
            autoComplete="new-password"
          />
          <Field
            label={t.confirmLabel}
            type="password"
            value={form.confirm}
            onChange={update("confirm")}
            error={errors.confirm}
            placeholder={t.confirmPlaceholder}
            autoComplete="new-password"
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? t.submitting : t.submit}
        </button>

        <p className="foot-note">
          {t.haveAccount} <Link href="/login" className="link">{t.logIn}</Link>
        </p>
      </form>
    </main>
  );
}

function Field({
  label,
  error,
  type,
  ...props
}: {
  label: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && reveal ? "text" : type;

  return (
    <div className="field">
      <label className="label">{label}</label>
      <div className={isPassword ? "input-reveal" : undefined}>
        <input
          className="input"
          type={inputType}
          aria-invalid={error ? "true" : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="reveal-btn"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? "Hide password" : "Show password"}
            aria-pressed={reveal}
          >
            {reveal ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
