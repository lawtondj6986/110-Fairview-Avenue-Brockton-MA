"use client";

import { useRef } from "react";
import type { ReplyTemplate } from "@/lib/reply-templates";

/** Message box with one-click starting points. Templates only fill the text; staff edit and send. */
export function ReplyComposer({ templates }: { templates: ReplyTemplate[] }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const use = (body: string) => {
    const el = ref.current;
    if (!el) return;
    if (el.value.trim() && !window.confirm("Replace what you have written with this template?")) return;
    el.value = body;
    el.focus();
    const at = body.indexOf("[");
    if (at >= 0) el.setSelectionRange(at, body.indexOf("]", at) + 1);
  };
  return (
    <div className="space-y-2">
      {templates.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow text-xs">Start from</span>
          {templates.map((t) => (
            <button key={t.label} type="button" onClick={() => use(t.body)} className="chip min-h-8 px-2.5 text-xs">
              {t.label}
            </button>
          ))}
        </div>
      )}
      <textarea ref={ref} name="body" className="input min-h-40" required maxLength={6000} aria-label="Message" placeholder="Write a reply or note…" />
      {templates.length > 0 && <p className="text-xs text-muted">Templates only fill in the message. Replace anything in [BRACKETS], and change the lead status separately.</p>}
    </div>
  );
}
