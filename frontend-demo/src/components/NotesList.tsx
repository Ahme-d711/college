"use client";
import { Lock } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { ComplaintDetail } from "@/lib/types";

export function NotesList({ notes }: { notes: ComplaintDetail["notes"] }) {
  const { t, fmtDate } = useI18n();
  if (!notes.length) return <p className="text-[12px] text-muted">{t("No notes yet.")}</p>;
  return (
    <ul className="space-y-2.5">
      {[...notes].reverse().map((n) => (
        <li key={n.id} className="rounded-md border border-[#E9C86B] bg-[#FFFBEB] px-3 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-warning-text">
            <Lock className="h-3 w-3" /> INTERNAL · {n.author_name} · {fmtDate(n.created_at)}
          </div>
          <p className="mt-0.5 whitespace-pre-line text-[13px]">{n.note_text}</p>
        </li>
      ))}
    </ul>
  );
}
