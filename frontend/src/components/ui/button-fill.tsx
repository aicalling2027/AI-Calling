"use client";

import { useEffect } from "react";

/**
 * Global Glass Shatter interaction for all main buttons (`.btn-fill`,
 * `.btn-primary`, `.btn-glass`).
 *
 * - On click/activation: plays a crisp Web Audio tactile tap, emits an
 *   expanding glass shockwave ring, and bursts 3D polygonal glossy glass shards
 *   smoothly outward from the button while triggering `.btn-shattering`.
 * - Mounted once in the root layout so `<Button>`, `buttonVariants()` links,
 *   and `.btn-primary` / `.btn-glass` buttons all share the animation.
 */

const SHARD_CLIP_PATHS = [
  "polygon(50% 0%, 100% 38%, 74% 100%, 12% 82%)",
  "polygon(8% 15%, 92% 0%, 100% 72%, 34% 100%)",
  "polygon(20% 0%, 100% 18%, 62% 100%, 0% 68%)",
  "polygon(0% 25%, 78% 0%, 96% 85%, 24% 100%)",
  "polygon(50% 0%, 98% 92%, 4% 84%)",
];

const SHATTER_TIMERS = new WeakMap<HTMLElement, number>();

function playTactileTap() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    osc.type = "sine";
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.04);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 120);
  } catch {
    // Audio playback is strictly progressive enhancement.
  }
}

function spawnGlassShatter(
  button: HTMLElement,
  clientX: number,
  clientY: number,
) {
  const rect = button.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  // Keyboard activations send clientX = 0, clientY = 0; fall back to center.
  const originX = clientX > 0 ? clientX : rect.left + rect.width / 2;
  const originY = clientY > 0 ? clientY : rect.top + rect.height / 2;

  const isPrimaryBlue =
    button.classList.contains("btn-primary") ||
    button.className.includes("from-[#4B8BFF]") ||
    button.className.includes("bg-[#185ADB]");

  const container = document.createElement("div");
  container.setAttribute("aria-hidden", "true");
  container.style.position = "fixed";
  container.style.inset = "0";
  container.style.pointerEvents = "none";
  container.style.zIndex = "9999";
  container.style.overflow = "hidden";

  // Smooth expanding glass shockwave ring from click point
  const ring = document.createElement("div");
  ring.style.position = "fixed";
  ring.style.left = `${originX}px`;
  ring.style.top = `${originY}px`;
  ring.style.width = "16px";
  ring.style.height = "16px";
  ring.style.borderRadius = "9999px";
  ring.style.border = isPrimaryBlue
    ? "2px solid rgba(164, 203, 255, 0.9)"
    : "2px solid rgba(24, 90, 219, 0.45)";
  ring.style.boxShadow = "0 0 14px rgba(255, 255, 255, 0.7)";
  container.appendChild(ring);

  ring.animate(
    [
      { transform: "translate(-50%, -50%) scale(0.5)", opacity: 0.9 },
      { transform: "translate(-50%, -50%) scale(7.5)", opacity: 0 },
    ],
    {
      duration: 640,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      fill: "forwards",
    },
  );

  const shardCount = 26;
  const animations: Animation[] = [];

  for (let i = 0; i < shardCount; i++) {
    const shard = document.createElement("div");
    const size = 12 + Math.random() * 14;

    // Distribute starting positions across the button face.
    const startX =
      rect.left +
      (rect.width * (i + 0.5)) / shardCount +
      (Math.random() - 0.5) * 24;
    const startY = rect.top + rect.height * (0.12 + Math.random() * 0.76);

    shard.style.position = "fixed";
    shard.style.left = `${startX}px`;
    shard.style.top = `${startY}px`;
    shard.style.width = `${size}px`;
    shard.style.height = `${size * (0.72 + Math.random() * 0.55)}px`;
    shard.style.clipPath =
      SHARD_CLIP_PATHS[i % SHARD_CLIP_PATHS.length] ?? SHARD_CLIP_PATHS[0];
    shard.style.background = isPrimaryBlue
      ? "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(164,203,255,0.88) 48%, rgba(24,90,219,0.68) 100%)"
      : "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(210,226,255,0.9) 52%, rgba(96,165,250,0.68) 100%)";
    shard.style.filter = "drop-shadow(0 6px 12px rgba(13, 42, 107, 0.25))";
    shard.style.willChange = "transform, opacity";

    container.appendChild(shard);

    // Wider outward scatter trajectory with graceful 3D tumble & gravity arc.
    const angle =
      Math.atan2(startY - originY, startX - originX) +
      (Math.random() - 0.5) * 1.15;
    const distance = 96 + Math.random() * 140;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance + 30 + Math.random() * 44;
    const rx = (Math.random() - 0.5) * 420;
    const ry = (Math.random() - 0.5) * 420;
    const rz = (Math.random() - 0.5) * 340;

    const anim = shard.animate(
      [
        {
          transform:
            "perspective(700px) translate3d(-50%, -50%, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)",
          opacity: 1,
        },
        {
          transform: `perspective(700px) translate3d(calc(-50% + ${tx * 0.68}px), calc(-50% + ${ty * 0.55}px), 54px) rotateX(${rx * 0.6}deg) rotateY(${ry * 0.6}deg) rotateZ(${rz * 0.6}deg) scale(0.95)`,
          opacity: 0.94,
          offset: 0.44,
        },
        {
          transform: `perspective(700px) translate3d(calc(-50% + ${tx}px), calc(-50% + ${ty}px), 0px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(0.18)`,
          opacity: 0,
        },
      ],
      {
        duration: 900 + Math.random() * 220,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards",
      },
    );
    animations.push(anim);
  }

  document.body.appendChild(container);

  const longest = animations[animations.length - 1];
  if (longest) {
    longest.onfinish = () => container.remove();
  } else {
    window.setTimeout(() => container.remove(), 1250);
  }
}

export function ButtonFill() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const button = target.closest<HTMLElement>(
        ".btn-fill, .btn-primary, .btn-glass",
      );
      if (!button || button.hasAttribute("disabled")) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduced) return;

      playTactileTap();

      button.classList.remove("btn-shattering");
      // Force reflow so rapid clicks replay the rebound keyframe cleanly.
      void button.offsetWidth;
      button.classList.add("btn-shattering");

      const prevTimer = SHATTER_TIMERS.get(button);
      if (prevTimer) {
        window.clearTimeout(prevTimer);
      }
      const nextTimer = window.setTimeout(() => {
        button.classList.remove("btn-shattering");
        SHATTER_TIMERS.delete(button);
      }, 640);
      SHATTER_TIMERS.set(button, nextTimer);

      spawnGlassShatter(button, event.clientX, event.clientY);
    }

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
