"use client";

import { useEffect, useRef } from "react";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const COLORS = ["#d4a83a", "#f6c844", "#e8608a", "#4fb3d9", "#e0435a"];

/* Small fireworks that pop behind the header while a visitor hovers the
   Vision Board link. Sparks already in the air finish when the hover ends.
   Nothing runs for anyone who asked their device to reduce motion. */
export function HeaderFireworks({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const running = useRef(false);
  const frame = useRef(0);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      running.current = false;
    },
    [],
  );

  useEffect(() => {
    activeRef.current = active;
    const element = canvas.current;
    if (!active || !element || running.current) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const ctx = element.getContext("2d");
    if (!ctx) {
      return;
    }
    const ratio = window.devicePixelRatio || 1;
    const width = element.clientWidth;
    const height = element.clientHeight;
    element.width = Math.round(width * ratio);
    element.height = Math.round(height * ratio);
    ctx.scale(ratio, ratio);

    const sparks: Spark[] = [];
    let nextBurst = 0;
    running.current = true;

    function burst() {
      const x = width * (0.08 + Math.random() * 0.84);
      const y = height * (0.25 + Math.random() * 0.5);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = 28;
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        const speed = 1.6 + Math.random() * 1.6;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color,
        });
      }
    }

    function tick(time: number) {
      if (activeRef.current && time >= nextBurst) {
        burst();
        nextBurst = time + 260 + Math.random() * 260;
      }
      ctx!.clearRect(0, 0, width, height);
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vx *= 0.96;
        spark.vy = spark.vy * 0.96 + 0.05;
        spark.life -= 0.016;
        if (spark.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx!.globalAlpha = Math.min(1, spark.life * 1.3);
        ctx!.fillStyle = spark.color;
        ctx!.beginPath();
        ctx!.arc(spark.x, spark.y, 2.4, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
      if (activeRef.current || sparks.length) {
        frame.current = requestAnimationFrame(tick);
      } else {
        running.current = false;
      }
    }
    /* Leaving the hover lets sparks fade; only unmounting stops the loop. */
    frame.current = requestAnimationFrame(tick);
  }, [active]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full"
    />
  );
}
