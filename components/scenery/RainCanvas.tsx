"use client";

import { useEffect, useRef } from "react";

// Rain in three depths on one canvas: far drops are short, faint and slow, near ones long and fast.
// Each drop falls to its own spot on the wet street and splashes there. Paused off screen and when the tab is hidden;
// never runs with reduced motion (the CSS hides the canvas too).
const LAYERS = [
  { count: 110, len: 9, speed: 650, alpha: 0.1, width: 1 },
  { count: 70, len: 17, speed: 1050, alpha: 0.16, width: 1 },
  { count: 16, len: 34, speed: 1600, alpha: 0.24, width: 1.6 },
];
const WIND = 0.16; // horizontal pixels per pixel of fall

type Drop = { x: number; y: number; ground: number; layer: number };
type Splash = { x: number; y: number; age: number; size: number };

export function RainCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, streetTop = 0, streetBottom = 0;
    let drops: Drop[] = [];
    const splashes: Splash[] = [];

    const ground = () => streetTop + Math.random() * (streetBottom - streetTop);
    const spawn = (d: Drop, anywhere: boolean) => {
      d.ground = ground();
      d.y = anywhere ? Math.random() * d.ground : -LAYERS[d.layer].len - Math.random() * 80;
      d.x = Math.random() * (w + d.ground * WIND) - d.ground * WIND; // lands anywhere across the width despite the wind
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      const box = hero.getBoundingClientRect();
      const street = hero.querySelector(".street")?.getBoundingClientRect();
      w = box.width; h = box.height;
      streetTop = street ? street.top - box.top + 6 : h * 0.9;
      streetBottom = street ? Math.min(h, street.bottom - box.top) : h;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = LAYERS.flatMap((l, layer) => Array.from({ length: l.count }, () => ({ x: 0, y: 0, ground: 0, layer })));
      drops.forEach((d) => spawn(d, true));
    };

    let last = 0, frame = 0, running = false;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      for (const d of drops) {
        const l = LAYERS[d.layer];
        const fall = l.speed * dt;
        d.y += fall; d.x += fall * WIND;
        if (d.y >= d.ground) {
          if (d.layer > 0) splashes.push({ x: d.x, y: d.ground, age: 0, size: d.layer === 2 ? 5 : 3 });
          spawn(d, false);
          continue;
        }
        ctx.strokeStyle = `rgba(195, 202, 214, ${l.alpha})`;
        ctx.lineWidth = l.width;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - l.len * WIND, d.y - l.len);
        ctx.stroke();
      }
      // a splash is a flat ring opening on the street, gone in a quarter second
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.age += dt / 0.25;
        if (s.age >= 1) { splashes.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(195, 202, 214, ${0.35 * (1 - s.age)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.size * (0.4 + s.age), s.size * 0.3 * (0.4 + s.age), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => { if (!running && !document.hidden) { running = true; last = performance.now(); frame = requestAnimationFrame(tick); } };
    const stop = () => { running = false; cancelAnimationFrame(frame); };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(hero);
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(hero);
    const onVisibility = () => (document.hidden || !visible ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);

  return <canvas ref={ref} className="rain" aria-hidden="true" />;
}
