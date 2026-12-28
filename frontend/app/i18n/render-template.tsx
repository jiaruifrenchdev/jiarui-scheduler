import type { ReactNode } from "react";

/**
 * Renders a translation string that may contain `**bold**` markers and
 * `{placeholder}` interpolations into React nodes (plain text + <strong>).
 * Placeholders are substituted before the bold-marker split, so a value can
 * sit inside or outside `**...**`.
 */
export function renderTemplate(template: string, values: Record<string, string> = {}): ReactNode[] {
  const withValues = template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
  const parts = withValues.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}
