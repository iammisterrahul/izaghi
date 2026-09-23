import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The Director drives the single storyteller record-dot.
 *
 * Each Stop owns a scroll range (a "hold") and a target function returning where the
 * dot should be for hold-progress p ∈ [0,1]. Anchors are read live from the DOM every
 * frame (getBoundingClientRect), so pins, horizontal tracks and magnetic buttons all
 * "just work". Between holds the dot flies an eased arc from one stop to the next.
 */

export type Target = { x: number; y: number; d: number; o: number; r: number; blink?: boolean };

export type Stop = {
  name: string;
  range: () => [number, number];
  target: (p: number) => Target;
};

const BASE = 120; // px — the dot's intrinsic size; it only ever scales down (stays crisp)

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Remap v from [a,b] to [0,1], clamped. */
export const seg = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

export function at(el: Element | null, extra: Partial<Target> = {}): Target {
  if (!el) return { x: innerWidth / 2, y: innerHeight / 2, d: 0, o: 0, r: 50, ...extra };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width, o: 1, r: 50, ...extra };
}

export function mixTarget(a: Target, b: Target, t: number): Target {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    d: lerp(a.d, b.d, t),
    o: lerp(a.o, b.o, t),
    r: lerp(a.r, b.r, t),
    blink: t > 0.5 ? b.blink : a.blink,
  };
}

export function createDirector(root: HTMLElement, stops: Stop[], boot: () => Target) {
  const core = root.querySelector<HTMLElement>(".recdot-core")!;
  const trailEls = Array.from(root.querySelectorAll<HTMLElement>(".recdot-trail"));
  const travelEase = gsap.parseEase("power2.inOut");
  const introEase = gsap.parseEase("expo.inOut");

  let ranges: [number, number][] = [];
  const measure = () => {
    ranges = stops.map((s) => s.range());
  };
  measure();
  ScrollTrigger.addEventListener("refresh", measure);

  const state = { intro: 0 };
  const cur = { x: innerWidth / 2, y: innerHeight / 2, d: 0, o: 0, r: 50 };
  const trails = trailEls.map(() => ({ x: cur.x, y: cur.y, d: 0 }));
  let angle = 0;
  let lastRadius = -1;

  function compute(s: number): Target {
    const n = stops.length;
    if (!n) return boot();
    if (s <= ranges[0][0]) return stops[0].target(0);
    for (let i = 0; i < n; i++) {
      const [a, b] = ranges[i];
      if (s >= a && s <= b) return stops[i].target(b > a ? (s - a) / (b - a) : 1);
      const next = ranges[i + 1];
      if (next && s > b && s < next[0]) {
        const e = travelEase((s - b) / (next[0] - b));
        const A = stops[i].target(1);
        const B = stops[i + 1].target(0);
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const dist = Math.hypot(dx, dy) || 1;
        // Curved flight: bow sideways, alternating direction per leg.
        const bend = Math.sin(Math.PI * e) * Math.min(dist * 0.22, 180) * (i % 2 ? 1 : -1);
        const t = mixTarget(A, B, e);
        t.x += (-dy / dist) * bend;
        t.y += (dx / dist) * bend;
        t.d *= 1 + 0.3 * Math.sin(Math.PI * e); // swell mid-flight
        return t;
      }
    }
    return stops[n - 1].target(1);
  }

  function tick(time: number, deltaMs: number) {
    const dt = Math.min(deltaMs, 64) / 1000 || 1 / 60;
    let T = compute(window.scrollY);
    if (state.intro < 1) T = mixTarget(boot(), T, introEase(state.intro));

    const k = 1 - Math.exp(-dt * 48); // scroll is already smoothed by Lenis; this only softens jumps
    const px = cur.x;
    const py = cur.y;
    cur.x += (T.x - cur.x) * k;
    cur.y += (T.y - cur.y) * k;
    cur.d += (T.d - cur.d) * (1 - Math.exp(-dt * 16));
    cur.o += (T.o - cur.o) * (1 - Math.exp(-dt * 14));
    cur.r += (T.r - cur.r) * k;

    const vx = (cur.x - px) / dt;
    const vy = (cur.y - py) / dt;
    const speed = Math.hypot(vx, vy);
    const round = cur.r > 45;
    if (speed > 60 && round) angle = (Math.atan2(vy, vx) * 180) / Math.PI;
    const stretch = round ? 1 + Math.min(speed / 2600, 0.75) : 1;
    const scale = Math.max(cur.d, 0) / BASE;
    const blink = T.blink ? 0.55 + 0.45 * Math.cos(time * Math.PI * 2 * 0.7) : 1;

    core.style.transform = `translate3d(${cur.x.toFixed(2)}px,${cur.y.toFixed(2)}px,0) rotate(${
      round ? angle.toFixed(1) : 0
    }deg) scale(${(scale * stretch).toFixed(4)},${(scale / Math.sqrt(stretch)).toFixed(4)})`;
    core.style.opacity = (clamp01(cur.o) * blink).toFixed(3);
    const rr = Math.round(cur.r * 2) / 2;
    if (rr !== lastRadius) {
      core.style.borderRadius = `${rr}%`;
      lastRadius = rr;
    }

    // Comet trail — only visible while travelling fast.
    const trailAlpha = clamp01((speed - 200) / 1600) * clamp01(cur.o);
    let lx = cur.x;
    let ly = cur.y;
    trails.forEach((t, i) => {
      const kk = 1 - Math.exp(-dt * (16 - i * 4));
      t.x += (lx - t.x) * kk;
      t.y += (ly - t.y) * kk;
      const s = scale * (0.8 - i * 0.18);
      trailEls[i].style.transform = `translate3d(${t.x.toFixed(2)}px,${t.y.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
      trailEls[i].style.opacity = (trailAlpha * (0.4 - i * 0.12)).toFixed(3);
      lx = t.x;
      ly = t.y;
    });
  }

  gsap.ticker.add(tick);

  return {
    state,
    playIntro(duration = 1.4) {
      return gsap.to(state, { intro: 1, duration, ease: "none" });
    },
    destroy() {
      gsap.ticker.remove(tick);
      ScrollTrigger.removeEventListener("refresh", measure);
    },
  };
}
