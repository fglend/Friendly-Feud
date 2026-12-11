import { useEffect, useRef, useState } from "react";

/**
 * Full-screen animated background for the Showtime ("default") theme:
 * flowing bands of thin light strands with drifting particles, on a night-blue field.
 * The strands bend away from the pointer/finger. Pauses when the tab is hidden and
 * draws a single still frame when the user prefers reduced motion.
 */

const KNOWN_THEMES = ["default", "classic", "darkTheme", "slate", "educational", "red"];

// The theme on <body> drives the page colors; fall back to <html> (set by next-themes)
function activeTheme(): string {
  const fromBody = KNOWN_THEMES.find((k) => document.body.classList.contains(k));
  if (fromBody) return fromBody;
  return KNOWN_THEMES.find((k) => document.documentElement.classList.contains(k)) ?? "default";
}

interface Ribbon {
  baseY: number; // 0..1 of height
  amp: number; // 0..1 of height
  freq: number;
  speed: number;
  phase: number;
  hue: number;
  strands: number;
  spread: number; // vertical spacing between strands, px
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  tw: number;
}

export default function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  // Only show in the Showtime theme; watch for theme changes on <html> and <body>
  useEffect(() => {
    const update = () => setEnabled(activeTheme() === "default");
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let ribbons: Ribbon[] = [];
    let particles: Particle[] = [];
    let raf = 0;
    const start = performance.now();
    // Pointer position, smoothed toward the target each frame
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const small = width < 700;
      const strands = small ? 9 : 16;
      ribbons = [
        { baseY: 0.62, amp: 0.1, freq: 1.6, speed: 0.12, phase: 0, hue: 222, strands, spread: 5 },
        { baseY: 0.7, amp: 0.08, freq: 2.3, speed: -0.09, phase: 2.1, hue: 205, strands, spread: 4 },
        { baseY: 0.45, amp: 0.12, freq: 1.1, speed: 0.07, phase: 4.2, hue: 245, strands, spread: 6 },
      ];
      if (!small) {
        ribbons.push({ baseY: 0.8, amp: 0.06, freq: 3.1, speed: 0.15, phase: 1.3, hue: 195, strands: 10, spread: 3 });
      }

      const count = small ? 36 : 80;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        vy: -(Math.random() * 0.18 + 0.04),
        vx: (Math.random() - 0.5) * 0.08,
        tw: Math.random() * Math.PI * 2,
      }));
    };

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      // Night-blue field with a soft glow rising from below
      ctx.globalCompositeOperation = "source-over";
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, "#050817");
      bg.addColorStop(0.55, "#08103a");
      bg.addColorStop(1, "#0d1d66");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const glow = ctx.createRadialGradient(width * 0.5, height * 1.05, 0, width * 0.5, height * 1.05, height * 0.9);
      glow.addColorStop(0, "rgba(64, 120, 255, 0.35)");
      glow.addColorStop(1, "rgba(64, 120, 255, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Light strands
      ctx.globalCompositeOperation = "lighter";
      const step = width < 700 ? 14 : 18;
      const hueShift = Math.sin(t * 0.05) * 12;
      for (const rb of ribbons) {
        for (let s = 0; s < rb.strands; s++) {
          const offset = (s - rb.strands / 2) * rb.spread;
          const edge = 1 - Math.abs(s - rb.strands / 2) / (rb.strands / 2); // brighter in the middle
          ctx.beginPath();
          for (let x = -step; x <= width + step; x += step) {
            const nx = x / width;
            let y =
              rb.baseY * height +
              offset +
              Math.sin(nx * rb.freq * Math.PI * 2 + t * rb.speed * 6 + rb.phase + s * 0.05) * rb.amp * height +
              Math.sin(nx * rb.freq * 1.7 * Math.PI - t * rb.speed * 4 + s * 0.11) * rb.amp * 0.35 * height;
            // Bend away from the pointer
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const influence = Math.exp(-(dx * dx) / (2 * 140 * 140)) * Math.exp(-(dy * dy) / (2 * 180 * 180));
            y += (dy >= 0 ? 1 : -1) * influence * 60;
            if (x === -step) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `hsla(${rb.hue + hueShift}, 95%, ${62 + edge * 18}%, ${0.05 + edge * 0.13})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Drifting particles that twinkle and scatter from the pointer
      for (const p of particles) {
        if (!reduceMotion) {
          p.y += p.vy;
          p.x += p.vx;
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 120 * 120 && d2 > 1) {
            const push = (1 - Math.sqrt(d2) / 120) * 1.2;
            p.x += (dx / Math.sqrt(d2)) * push;
            p.y += (dy / Math.sqrt(d2)) * push;
          }
          if (p.y < -5) {
            p.y = height + 5;
            p.x = Math.random() * width;
          }
          if (p.x < -5) p.x = width + 5;
          if (p.x > width + 5) p.x = -5;
        }
        const alpha = 0.35 + Math.sin(t * 1.5 + p.tw) * 0.25;
        ctx.fillStyle = `rgba(190, 215, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      cancelAnimationFrame(raf);
      if (reduceMotion) {
        draw(start + 20000);
      } else if (!document.hidden) {
        raf = requestAnimationFrame(loop);
      }
    };

    const onResize = () => {
      setup();
      if (reduceMotion) draw(start + 20000);
    };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
    };
    const onLeave = () => {
      pointer.tx = -9999;
      pointer.ty = -9999;
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else startLoop();
    };

    setup();
    startLoop();
    window.addEventListener("resize", onResize);
    if (!reduceMotion) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <canvas ref={canvasRef} className="ambient-bg" aria-hidden="true" />;
}
