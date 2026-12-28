"use client";

import Link from "next/link";

import { BrandHeader } from "./brand-header";
import { LanguageProvider, useLanguage } from "./i18n/language-context";
import { LanguageSwitcher } from "./language-switcher";
import { homeDictionaries } from "./i18n/translations";

function HomeCard() {
  const { locale } = useLanguage();
  const t = homeDictionaries[locale];

  return (
    <div className="card">
      <LanguageSwitcher />
      <BrandHeader />
      <h1 className="card-title">
        <span className="brand">{t.title}</span>
      </h1>

      <p className="card-sub">{t.subtitle}</p>
      <div className="home-actions">
        <Link href="/login" className="btn btn-primary">
          {t.login}
        </Link>
        <Link href="/register" className="link">
          {t.createAccount}
        </Link>
      </div>
    </div>
  );
}

export function HomeContent() {
  return (
    <LanguageProvider>
      <main className="auth-wrap">
        <HomeCard />
      </main>
    </LanguageProvider>
  );
}
