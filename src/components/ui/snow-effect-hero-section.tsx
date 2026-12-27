"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SnowOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of snowflakes. Automatically scales down on narrow viewports if omitted. */
  snowCount?: number;
  /** Fall speed multiplier. */
  snowSpeed?: number;
  /** Sideways drift. Negative blows left. */
  wind?: number;
  /** Snow follows the pointer in 3D. */
  parallax?: boolean;
  /** Overall opacity multiplier for the snow layer (0 to 1). */
  overlayAlpha?: number;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

function SnowCanvas({
  count,
  speed,
  wind,
  parallax,
  overlayAlpha,
  reduced,
}: {
  count: number;
  speed: number;
  wind: number;
  parallax: boolean;
  overlayAlpha: number;
  reduced: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx || reduced) return;

    // Draw one soft white flake once, then stamp it for every particle
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d");
    if (!sctx) return;

    const gradient = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.4, "rgba(255,255,255,0.8)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    sctx.fillStyle = gradient;
    sctx.fillRect(0, 0, 64, 64);

    const rand = (min: number, max: number) => Math.random() * (max - min) + min;
    const wrap = (v: number) => ((((v + 1000) % 2000) + 2000) % 2000) - 1000;

    const effectiveCount =
      window.innerWidth < 768 ? Math.max(60, Math.round(count * 0.55)) : count;

    const flakes = Array.from({ length: effectiveCount }, () => ({
      x: rand(-1000, 1000),
      y: rand(-1000, 1000),
      z: rand(-1000, 1000),
      vx: rand(-1.5, 1.5),
      vy: rand(3, 7),
      vz: rand(-1.5, 1.5),
      size: rand(6, 14),
    }));

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth || window.innerWidth;
      height = host.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const pointer = { x: 0, y: 0 };
    const camera = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = e.clientX - rect.left - rect.width / 2;
      pointer.y = e.clientY - rect.top - rect.height / 2;
    };
    if (parallax) {
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    let frame = 0;
    let last = performance.now();
    let isVisible = true;

    const draw = (now: number) => {
      if (!isVisible || document.hidden) return;
      // 1 = one frame at 60fps, so speed stays consistent on 120Hz displays
      const dt = Math.min((now - last) / (1000 / 60), 3);
      last = now;

      const ease = 1 - Math.pow(0.95, dt);
      camera.x += (pointer.x - camera.x) * ease;
      camera.y += (pointer.y - camera.y) * ease;

      ctx.clearRect(0, 0, width, height);
      const focal = height * 0.65;

      for (const f of flakes) {
        f.x = wrap(f.x + (f.vx + wind) * speed * dt);
        f.y = wrap(f.y + f.vy * speed * dt);
        f.z = wrap(f.z + f.vz * speed * dt);

        const depth = 1000 - f.z;
        if (depth < 50) continue;
        const scale = focal / depth;
        const shift = 1 - depth / 1000;
        const px = width / 2 + f.x * scale + camera.x * shift * 0.3;
        const py = height / 2 + f.y * scale + camera.y * shift * 0.3;
        const size = Math.min(f.size * scale, 24);

        ctx.globalAlpha = Math.min(1, Math.max(0.2, scale * 1.2)) * overlayAlpha;
        ctx.drawImage(sprite, px - size / 2, py - size / 2, size, size);
      }

      frame = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      cancelAnimationFrame(frame);
      if (isVisible && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        startLoop();
      } else {
        cancelAnimationFrame(frame);
      }
    });
    visibility.observe(host);

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onMove);
      ctx.clearRect(0, 0, width, height);
    };
  }, [count, speed, wind, parallax, overlayAlpha, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

export function SnowOverlay({
  snowCount = 180,
  snowSpeed = 0.55,
  wind = 0,
  parallax = true,
  overlayAlpha = 0.75,
  className,
  ...props
}: SnowOverlayProps) {
  const reduced = usePrefersReducedMotion();

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-30 overflow-hidden",
        className
      )}
      {...props}
    >
      <SnowCanvas
        count={snowCount}
        speed={snowSpeed}
        wind={wind}
        parallax={parallax}
        overlayAlpha={overlayAlpha}
        reduced={reduced}
      />
    </div>
  );
}

export default SnowOverlay;
