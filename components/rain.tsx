"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface Drop {
  x: number;
  y: number;
  r: number;
  vy: number;
  trail: number;
}

/**
 * Soft rain on glass: droplets that cling, then slide and leave a trail.
 * Off under reduced motion; paused while off-screen or the tab is hidden.
 */
export function Rain({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let drops: Drop[] = [];
    let raf = 0;
    let visible = true;
    let last = performance.now();

    const spawn = (anywhere: boolean): Drop => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.8 + Math.random() * 2.2,
      vy: Math.random() < 0.25 ? 40 + Math.random() * 120 : 0,
      trail: 0,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 9000);
      drops = Array.from({ length: count }, () => spawn(true));
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        // Clinging drops sometimes let go and start to slide.
        if (d.vy === 0 && Math.random() < 0.0015)
          d.vy = 30 + Math.random() * 90;
        if (d.vy > 0) {
          d.vy = Math.min(d.vy + 60 * dt, 260);
          d.y += d.vy * dt;
          d.x += Math.sin(d.y * 0.05) * 0.15;
          d.trail = Math.min(d.trail + d.vy * dt, 60);
        }
        if (d.y - d.trail > h) {
          drops[i] = spawn(false);
          continue;
        }
        if (d.trail > 1) {
          const g = ctx.createLinearGradient(d.x, d.y - d.trail, d.x, d.y);
          g.addColorStop(0, "rgba(255,255,255,0)");
          g.addColorStop(1, "rgba(255,255,255,0.28)");
          ctx.strokeStyle = g;
          ctx.lineWidth = d.r * 0.9;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y - d.trail);
          ctx.lineTo(d.x, d.y);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,255,255,0.38)";
        ctx.ellipse(d.x, d.y, d.r, d.r * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.4, d.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", start);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", start);
    };
  }, []);

  return (
    <div aria-hidden="true" className={cn("pointer-events-none", className)}>
      <canvas ref={ref} className="size-full" />
    </div>
  );
}
