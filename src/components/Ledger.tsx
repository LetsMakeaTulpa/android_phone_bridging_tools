import { Reveal } from "../hooks/useReveal";
import { IconArrow } from "./icons";

interface Entry {
  n: string;
  title: string;
  desc: string;
  tags: string[];
  accent: string;
}

const ENTRIES: Entry[] = [
  {
    n: "01",
    title: "Tools & utilities",
    desc: "Calculators, converters, generators, planners, inspectors — small sharp instruments. This very bridge is one of them, built and running in front of you.",
    tags: ["forms", "local-first", "offline-ready"],
    accent: "text-signal",
  },
  {
    n: "02",
    title: "Dashboards & data views",
    desc: "KPI boards, charts that answer back, sortable tables, filter stacks, CSV in / insight out. Live data welcome.",
    tags: ["charts", "tables", "realtime"],
    accent: "text-phos",
  },
  {
    n: "03",
    title: "Games & playthings",
    desc: "Canvas arcade games, puzzle boxes, physics toys, typing drills, generative oddities — with sound, score and juice.",
    tags: ["canvas", "audio", "game-loops"],
    accent: "text-glowamber",
  },
  {
    n: "04",
    title: "Landing pages & portfolios",
    desc: "Launch pages, product stories, lookbooks and personal sites with real motion — scroll reveals, marquees, hover physics — not template wallpaper.",
    tags: ["motion", "copywriting", "responsive"],
    accent: "text-signal",
  },
  {
    n: "05",
    title: "Docs & knowledge bases",
    desc: "Manuals, FAQs, spec sheets, searchable notes and changelogs with proper typography and instant find.",
    tags: ["search", "navigation", "MDX-style"],
    accent: "text-phos",
  },
  {
    n: "06",
    title: "Creative experiments",
    desc: "Generative art, audio-reactive visuals, shader sketches, interactive posters — the strange stuff that makes people scroll back up.",
    tags: ["webgl", "generative", "audio-reactive"],
    accent: "text-glowamber",
  },
  {
    n: "07",
    title: "Prototypes & internal apps",
    desc: "Admin panels, CRUD flows, multi-step wizards, booking systems, inventory trackers — convincing working software, fast.",
    tags: ["state", "routing", "mock-APIs"],
    accent: "text-signal",
  },
  {
    n: "08",
    title: "API-connected things",
    desc: "Weather walls, crypto tickers, geo mashups, translation toys — anything a public API can feed. Like this page talking to your phone.",
    tags: ["fetch", "websockets", "webrtc"],
    accent: "text-phos",
  },
];

export default function Ledger() {
  return (
    <section id="manual" className="relative mx-auto mt-24 w-full max-w-6xl scroll-mt-24 px-4 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:gap-12">
        {/* sticky intro column */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <p className="mono-label text-signal">03 — Field manual</p>
            <h2 className="mt-3 font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">
              Everything that ships as a webpage,<br />
              <span className="text-signal">I can make.</span>
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-moss">
              You asked what's on the menu. The honest answer: anything that runs in a browser —
              React, canvas, WebRTC, audio, storage, sensors. The bridge above is exhibit A:
              a working tool, not a mockup. Here's the terrain, in eight strokes.
            </p>
            <div className="mt-6 border border-line bg-ink-850/70 p-4 font-mono text-[11px] leading-relaxed text-moss">
              <p className="text-fog">RULE OF THUMB</p>
              <p className="mt-1.5">
                If it has a screen, a state and a reason to respond when you touch it — ask.
                Every build ships as a real page you can open on any device.
              </p>
            </div>
          </Reveal>
        </div>

        {/* ledger rows */}
        <ol className="border-t border-line">
          {ENTRIES.map((e, i) => (
            <Reveal as="li" key={e.n} delay={Math.min(i * 60, 240)}>
              <div className="group grid grid-cols-[56px_1fr] items-start gap-4 border-b border-line px-2 py-6 transition-colors duration-200 hover:bg-ink-800/70 sm:grid-cols-[72px_1fr_210px] sm:gap-6 sm:px-4">
                <span className="font-display text-3xl font-extrabold leading-none sm:text-4xl">
                  <span className={`${e.accent} opacity-25 transition-opacity duration-200 group-hover:opacity-100`}>{e.n}</span>
                </span>
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-display text-xl font-bold tracking-tight transition-transform duration-200 group-hover:translate-x-1 sm:text-2xl">
                      {e.title}
                    </h3>
                    <IconArrow size={16} className="shrink-0 -translate-x-1 text-signal opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                  </div>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-moss">{e.desc}</p>
                </div>
                <div className="col-span-2 flex flex-wrap gap-1.5 sm:col-span-1 sm:justify-end sm:pt-1.5">
                  {e.tags.map((t) => (
                    <span key={t} className="border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-moss transition-colors duration-200 group-hover:border-line group-hover:text-fog/80">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
