import { useEffect, useState } from "react";
import { subscribeToasts, type ToastItem } from "../lib/toast";

const toneStyle: Record<string, string> = {
  ok: "border-phos/60 text-phos",
  warn: "border-glowamber/60 text-glowamber",
  err: "border-ember/60 text-ember",
  info: "border-line text-fog",
};

export default function Toasts() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => subscribeToasts(setItems), []);

  return (
    <div className="fixed bottom-4 left-4 z-[80] flex w-[min(320px,calc(100vw-2rem))] flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={`animate-pop border bg-ink-950/95 px-3 py-2.5 font-mono text-[11px] leading-snug tracking-wide shadow-[4px_4px_0_0_rgba(10,18,14,0.8)] backdrop-blur-sm ${toneStyle[t.tone]}`}
        >
          <span className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-1px] bg-current" />
          {t.text}
        </div>
      ))}
    </div>
  );
}
