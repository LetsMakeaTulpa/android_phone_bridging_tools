import { useEffect, useRef } from "react";
import type { LinkStatus } from "../hooks/useBridge";

interface Packet {
  lane: number;
  x: number;
  speed: number;
  len: number;
  hue: "mint" | "orange" | "amber";
}

/** Ambient field of data packets drifting along horizontal lanes behind the UI. */
export default function Background({ status }: { status: LinkStatus }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statusRef = useRef(status);
  statusRef.current = status;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const lanes = Array.from({ length: 9 }, (_, i) => (i + 0.5) / 9);
    const packets: Packet[] = Array.from({ length: 42 }, () => ({
      lane: Math.floor(Math.random() * lanes.length),
      x: Math.random(),
      speed: 0.0006 + Math.random() * 0.0022,
      len: 14 + Math.random() * 46,
      hue: Math.random() < 0.55 ? "mint" : Math.random() < 0.75 ? "orange" : "amber",
    }));

    const colors = {
      mint: "77,212,255", // ice blue
      orange: "255,122,69",
      amber: "242,193,78",
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const linked = statusRef.current === "linked";
      const boost = linked ? 2.1 : 1;

      // faint lane lines
      ctx.lineWidth = 1;
      lanes.forEach((ly, i) => {
        ctx.strokeStyle = `rgba(234,240,227,${i % 2 === 0 ? 0.028 : 0.016})`;
        ctx.beginPath();
        ctx.moveTo(0, ly * h);
        ctx.lineTo(w, ly * h);
        ctx.stroke();
      });

      packets.forEach((p) => {
        p.x += p.speed * boost;
        if (p.x > 1.05) {
          p.x = -0.05;
          p.lane = Math.floor(Math.random() * lanes.length);
        }
        const y = lanes[p.lane] * h;
        const x = p.x * w;
        const rgb = colors[p.hue];
        const alpha = linked ? 0.5 : 0.28;
        const grad = ctx.createLinearGradient(x - p.len, y, x, y);
        grad.addColorStop(0, `rgba(${rgb},0)`);
        grad.addColorStop(1, `rgba(${rgb},${alpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x - p.len, y);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = `rgba(${rgb},${alpha + 0.15})`;
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}
