const DEFAULT_ITEMS = [
  "PEER-TO-PEER",
  "NO ACCOUNTS",
  "FILES NEVER TOUCH A SERVER",
  "WEBRTC DATACHANNEL",
  "CLIPBOARD RELAY",
  "HAPTIC BUZZ",
  "LIVE SKETCH SYNC",
  "WORKS ON ANDROID CHROME",
];

export default function Marquee({ items = DEFAULT_ITEMS }: { items?: string[] }) {
  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center" aria-hidden={key === "b"}>
      {items.map((it, i) => (
        <span key={it} className="flex items-center">
          <span className={`mono-label px-5 ${i % 2 === 0 ? "text-fog/70" : "text-signal/80"}`}>{it}</span>
          <span className="inline-block h-1.5 w-1.5 rotate-45 bg-phos/60" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative z-10 mt-16 overflow-hidden border-y border-line bg-ink-950/60 py-3">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}
