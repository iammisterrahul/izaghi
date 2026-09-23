import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import Lenis from "lenis";
import { at, clamp01, createDirector, lerp, seg, type Stop, type Target } from "./director";

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));
const anchor = (name: string) => $(`[data-anchor="${name}"]`);

const TOTAL_SECONDS = 150; // the page is a 2'30" "recording"
const FPS = 24;
const pad = (n: number) => String(n).padStart(2, "0");
const timecode = (frames: number) => {
  const f = frames % FPS;
  const s = Math.floor(frames / FPS);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
};

export function init() {
  const html = document.documentElement;
  html.classList.add("motion-ready");
  const cleanups: Array<() => void> = [];

  /* ── Smooth scroll ─────────────────────────────────────────── */
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  cleanups.push(() => {
    gsap.ticker.remove(raf);
    lenis.destroy();
  });

  const onAnchorClick = (e: MouseEvent) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href")!;
    const el = id === "#top" ? 0 : $(id);
    if (el === null) return;
    e.preventDefault();
    lenis.scrollTo(el, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    history.replaceState(null, "", id === "#top" ? location.pathname : id);
  };
  document.addEventListener("click", onAnchorClick);
  cleanups.push(() => document.removeEventListener("click", onAnchorClick));

  /* ── HUD: scroll-driven timecode + scene label ─────────────── */
  const hud = $("[data-hud]");
  const tcEl = $("[data-hud-tc]");
  const stateEl = $("[data-hud-state]");
  const labelEl = $("[data-hud-label]");
  let lastFrame = -1;
  const hudTick = () => {
    const max = ScrollTrigger.maxScroll(window) || 1;
    const p = clamp01(window.scrollY / max);
    const frame = Math.floor(p * TOTAL_SECONDS * FPS);
    if (frame !== lastFrame && tcEl) {
      tcEl.textContent = timecode(frame);
      lastFrame = frame;
    }
    const stopped = p > 0.995;
    hud?.classList.toggle("is-stopped", stopped);
    if (stateEl) stateEl.textContent = stopped ? "STOP" : "REC";
  };
  gsap.ticker.add(hudTick);
  cleanups.push(() => gsap.ticker.remove(hudTick));

  /* ── Magnetic buttons + cursor ─────────────────────────────── */
  cleanups.push(magnetics(), cursor());

  /* ── Scenes (rebuilt per breakpoint) ───────────────────────── */
  const recdot = $("[data-recdot]")!;
  let director: ReturnType<typeof createDirector> | null = null;
  let introDone = false;
  const mm = gsap.matchMedia();

  mm.add({ desk: "(min-width: 900px)", mob: "(max-width: 899.98px)" }, (c) => {
    const desk = Boolean(c.conditions?.desk);
    const stops: Stop[] = [];
    const vw = () => innerWidth;
    const vh = () => innerHeight;

    /* 01 · HERO — dot sits in the A; wordmark drifts off as you scroll */
    const hero = $("[data-section=hero]")!;
    const heroST = ScrollTrigger.create({ trigger: hero, start: "top top", end: "+=70%", pin: true, scrub: true,
      animation: gsap.timeline()
        .to("[data-hero-inner]", { yPercent: -18, scale: 0.94, autoAlpha: 0, ease: "power1.in" }, 0.25)
        .fromTo("[data-hero-fade]", { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", duration: 0.3 }, 0)
        .fromTo("[data-hero-media]", { scale: 1.06 }, { scale: 1.22, yPercent: 8, ease: "none" }, 0)
        .fromTo("[data-hero-shade]", { opacity: 0.8 }, { opacity: 1, ease: "none" }, 0),
    });
    stops.push({
      name: "hero",
      range: () => [heroST.start, heroST.start + (heroST.end - heroST.start) * 0.3],
      target: () => at(anchor("hero")),
    });

    /* 02 · MANIFESTO — the dot becomes the tip of the red line that writes the manifesto */
    const manGrid = $("[data-man]")!;
    const manLine = $("[data-man-line]")!;
    const manTip = $("[data-man-tip]")!;
    gsap.set(manLine, { scaleY: 0 });
    const manST = ScrollTrigger.create({
      trigger: manGrid,
      start: "top 62%",
      end: "bottom 62%",
      scrub: true,
      onUpdate: (st) => {
        gsap.set(manLine, { scaleY: st.progress });
        gsap.set(manTip, { y: st.progress * manLine.offsetHeight - manTip.offsetHeight / 2 });
      },
    });
    stops.push({ name: "manifesto", range: () => [manST.start, manST.end], target: () => at(manTip) });

    /* 03 · PERSPECTIVES — step 01→06, then the dot opens the lens on the sixth */
    const pStage = $("[data-persp-stage]")!;
    const nodes = [1, 2, 3, 4, 5, 6].map((i) => anchor(`p${i}`)!);
    const items = $$("[data-persp-item]");
    const digits = $("[data-persp-digits]");
    const fill = $("[data-persp-fill]");
    const lens = $("[data-persp-lens]")!;
    const lensCopy = $("[data-lens-copy]")!;
    const lensG = $("[data-draw]", lensCopy);
    const lensImg = $("img", lens);
    const S0 = 0.05, STEP = 0.11; // six steps across p ∈ [0.05, 0.71]
    const stepAt = (p: number) => {
      const v = (p - S0) / STEP;
      const i = Math.max(0, Math.min(5, Math.floor(v)));
      const f = i >= 5 ? 0 : gsap.parseEase("power3.inOut")(seg(v - i, 0.55, 1));
      return { i, f, value: Math.min(5, i + f) };
    };
    gsap.set(lensCopy, { autoAlpha: 0, y: 30 });
    if (lensG) gsap.set(lensG, { drawSVG: "0%" });
    let lastActive = -1;
    const perspST = ScrollTrigger.create({
      trigger: pStage,
      start: "top top",
      end: desk ? "+=520%" : "+=420%",
      pin: true,
      scrub: true,
      onUpdate: (st) => {
        const p = st.progress;
        const { value } = stepAt(p);
        const active = Math.round(value);
        if (active !== lastActive) {
          items.forEach((el, i) => el.classList.toggle("is-active", i === active));
          lastActive = active;
        }
        if (digits) gsap.set(digits, { yPercent: (-100 / 6) * value });
        if (fill) gsap.set(fill, { scaleX: value / 5 });
        // Lens: a circle that grows out of node 06
        const sr = pStage.getBoundingClientRect();
        const nr = nodes[5].getBoundingClientRect();
        const cx = nr.left + nr.width / 2 - sr.left;
        const cy = nr.top + nr.height / 2 - sr.top;
        const maxR = Math.hypot(Math.max(cx, sr.width - cx), Math.max(cy, sr.height - cy));
        const lp = gsap.parseEase("expo.in")(seg(p, 0.76, 0.9));
        lens.style.clipPath = `circle(${p < 0.76 ? 0 : lerp(nr.width * 1.2, maxR, lp).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
        if (lensImg) gsap.set(lensImg, { scale: lerp(1.3, 1, seg(p, 0.76, 1)) });
        const cp = seg(p, 0.86, 0.97);
        gsap.set(lensCopy, { autoAlpha: cp, y: 30 * (1 - cp) });
        if (lensG) gsap.set(lensG, { drawSVG: `${seg(p, 0.84, 0.98) * 100}%` });
      },
    });
    stops.push({
      name: "perspectives",
      range: () => [perspST.start, perspST.end],
      target: (p) => {
        const { i, f } = stepAt(p);
        const t = i >= 5 ? at(nodes[5]) : ({ ...at(nodes[i]) } as Target);
        if (i < 5) {
          const n = at(nodes[i + 1]);
          t.x = lerp(t.x, n.x, f);
          t.y = lerp(t.y, n.y, f);
        }
        t.d *= 1 + 1.4 * seg(p, 0.7, 0.78); // swell before opening the lens
        t.o = 1 - seg(p, 0.77, 0.8);
        return t;
      },
    });

    /* 04 · SERVICES — horizontal reel; the dot is the playhead on the timeline */
    const sStage = $("[data-svc-stage]")!;
    const track = $("[data-svc-track]")!;
    const cards = $$("[data-svc-card]");
    let svcST: ScrollTrigger;
    if (desk) {
      const rule = $("[data-svc-rule]")!;
      const head = $("[data-svc-playhead]")!;
      const sFill = $("[data-svc-fill]");
      const dist = () => Math.max(0, track.scrollWidth - vw());
      let lastCard = -1;
      svcST = ScrollTrigger.create({
        trigger: sStage,
        start: "top top",
        end: () => `+=${Math.max(dist(), vh()) * 1.1}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          const p = st.progress;
          gsap.set(track, { x: -dist() * p });
          gsap.set(head, { x: rule.offsetWidth * p });
          if (sFill) gsap.set(sFill, { scaleX: p });
          const idx = Math.round(p * (cards.length - 1));
          if (idx !== lastCard) {
            cards.forEach((el, i) => el.classList.toggle("is-active", i === idx));
            lastCard = idx;
          }
        },
      });
      stops.push({ name: "services", range: () => [svcST.start, svcST.end], target: () => at(head) });
    } else {
      const heads = cards.map((_, i) => anchor(`svc${i + 1}`)!);
      svcST = ScrollTrigger.create({ trigger: sStage, start: "top 55%", end: "bottom 60%" });
      stops.push({
        name: "services",
        range: () => [svcST.start, svcST.end],
        target: () => {
          let best = heads[0];
          let bd = Infinity;
          for (const h of heads) {
            const r = h.getBoundingClientRect();
            const dd = Math.abs(r.top + r.height / 2 - vh() * 0.45);
            if (dd < bd) {
              bd = dd;
              best = h;
            }
          }
          cards.forEach((el, i) => el.classList.toggle("is-active", heads[i] === best));
          return at(best);
        },
      });
    }

    /* 05 · REEL — the dot swells into the frame and opens onto the showreel */
    const rStage = $("[data-reel-stage]")!;
    const rWin = $("[data-reel-window]")!;
    const rIntro = $("[data-reel-intro]")!;
    const rMedia = $("img, video", rWin);
    const rPlay = $(".reel-play", rWin);
    const rAnchor = anchor("reel")!;
    const teaser = $<HTMLVideoElement>("[data-reel-teaser]");
    const reelST = ScrollTrigger.create({
      trigger: rStage,
      start: "top top",
      end: "+=170%",
      pin: true,
      scrub: true,
      onUpdate: (st) => {
        const p = st.progress;
        const sr = rStage.getBoundingClientRect();
        const ar = rAnchor.getBoundingClientRect();
        const cx = ar.left + ar.width / 2 - sr.left;
        const cy = ar.top + ar.height / 2 - sr.top;
        const maxR = Math.hypot(Math.max(cx, sr.width - cx), Math.max(cy, sr.height - cy));
        const lp = gsap.parseEase("power3.in")(seg(p, 0.27, 0.62));
        rWin.style.clipPath = p < 0.27 ? "circle(0px at 50% 50%)" : `circle(${lerp(60, maxR, lp).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
        if (rMedia) gsap.set(rMedia, { scale: lerp(1.25, 1, seg(p, 0.27, 0.85)) });
        gsap.set(rIntro, { autoAlpha: 1 - seg(p, 0.3, 0.45), scale: lerp(1, 0.94, seg(p, 0.3, 0.5)) });
        if (rPlay) gsap.set(rPlay, { autoAlpha: seg(p, 0.55, 0.7), y: 20 * (1 - seg(p, 0.55, 0.7)) });
      },
      onToggle: (st) => {
        if (!teaser) return;
        if (st.isActive) teaser.play().catch(() => {});
        else teaser.pause();
      },
    });
    stops.push({
      name: "reel",
      range: () => [reelST.start, reelST.end],
      target: (p) => at(rAnchor, { d: lerp(rAnchor.offsetWidth, 120, gsap.parseEase("power2.in")(seg(p, 0.1, 0.28))), o: 1 - seg(p, 0.26, 0.3) }),
    });

    /* 06 · CRAFT — the dot squares off and stamps the イサギ seal */
    const cAnchor = anchor("craft")!;
    const sealEl = $("[data-craft-seal]")!;
    const brush = $("[data-craft-brush]");
    const craftTl = gsap.timeline({ paused: true })
      .fromTo(sealEl, { autoAlpha: 0, scale: 1.6, rotate: -8 }, { autoAlpha: 1, scale: 1, rotate: 0, ease: "back.out(2.2)", duration: 0.18 }, 0.5)
      .fromTo(brush, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "power2.out", duration: 0.25 }, 0.56)
      .set({}, {}, 1);
    const craftST = ScrollTrigger.create({
      trigger: ".craft-seal",
      start: desk ? "top 78%" : "top 85%",
      end: desk ? "center 42%" : "center 40%",
      scrub: true,
      animation: craftTl,
    });
    stops.push({
      name: "craft",
      range: () => [craftST.start, craftST.end],
      target: (p) => {
        const g = gsap.parseEase("power3.inOut")(seg(p, 0.12, 0.48));
        const sealW = sealEl.firstElementChild ? (sealEl.firstElementChild as HTMLElement).offsetWidth : 160;
        return at(cAnchor, { d: lerp(cAnchor.offsetWidth, Math.min(120, sealW), g), r: lerp(50, 16, g), o: 1 - seg(p, 0.52, 0.58) });
      },
    });

    /* 07 · CONTACT — back to REC: the dot blinks inside the call to action */
    const cta = anchor("contact")!;
    const contactST = ScrollTrigger.create({ trigger: ".contact-inner", start: "top 45%", end: () => `+=${ScrollTrigger.maxScroll(window)}` });
    stops.push({ name: "contact", range: () => [contactST.start, footST.start - vh() * 0.25], target: () => at(cta, { blink: true }) });

    /* FIN · the dot returns home — into the A of the wordmark, where it all began */
    const footST = ScrollTrigger.create({ trigger: ".footer", start: "top 88%" });
    stops.push({ name: "finale", range: () => [footST.start, Infinity], target: () => at(anchor("footer")) });

    /* ── Director ── */
    director?.destroy();
    director = createDirector(recdot, stops, () => at(anchor("boot")));
    if (introDone) director.state.intro = 1;
    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    return () => {
      director?.destroy();
      director = null;
      lens.style.clipPath = "";
      rWin.style.clipPath = "";
    };
  });
  cleanups.push(() => mm.revert());

  // Created after the pinned scenes so their positions include pin spacing.
  /* ── Global, breakpoint-independent effects ────────────────── */
  const global = gsap.context(() => {
    // Line-by-line masked reveals
    $$("[data-split]").forEach((el) => {
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        aria: "none", // text stays in the DOM, in order — no aria-label on <p>
        linesClass: "split-line",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.2,
            stagger: 0.09,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 86%", toggleActions: "play none none reverse" },
          }),
      });
    });

    ScrollTrigger.batch("[data-reveal]", {
      start: "top 90%",
      onEnter: (els) => gsap.fromTo(els, { y: 32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.1, ease: "expo.out", overwrite: true }),
      onLeaveBack: (els) => gsap.to(els, { y: 32, autoAlpha: 0, duration: 0.4, overwrite: true }),
    });
    gsap.set("[data-reveal]", { autoAlpha: 0, y: 32 });

    $$("[data-clip-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(14% 10% 14% 10% round 6px)" },
        { clipPath: "inset(0% 0% 0% 0% round 6px)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "center 55%", scrub: true } }
      );
      const img = $("img", el);
      if (img)
        gsap.fromTo(img, { scale: 1.25, yPercent: -6 }, { scale: 1, yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });

    $$("[data-parallax]").forEach((el) => {
      const amt = Number(el.dataset.parallax) || 10;
      gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Header / HUD switch to ink on the Mud White section
    const light = $("[data-light]");
    if (light) {
      ScrollTrigger.create({ trigger: light, start: "top 48px", end: "bottom 48px", toggleClass: { targets: html, className: "on-light" } });
      ScrollTrigger.create({ trigger: light, start: "top bottom-=36", end: "bottom bottom-=36", toggleClass: { targets: html, className: "hud-light" } });
    }
  });
  cleanups.push(() => global.revert());

  const labels = gsap.context(() => {
    $$("[data-section]").forEach((sec) =>
      ScrollTrigger.create({
        trigger: sec,
        start: "top center",
        end: "bottom center",
        onToggle: (st) => st.isActive && labelEl && (labelEl.textContent = sec.dataset.label ?? ""),
      })
    );
  });
  cleanups.push(() => labels.revert());
  ScrollTrigger.sort();
  ScrollTrigger.refresh();

  /* ── Preloader → press record → hero reveal ────────────────── */
  const intro = preloader(() => {
    introDone = true;
    director?.playIntro(1.5);
  });
  lenis.stop();
  cleanups.push(() => intro.kill());

  return () => cleanups.reverse().forEach((fn) => fn());

  function preloader(onRecord: () => void) {
    const pre = $("[data-preloader]");
    const tc = $("[data-preloader-tc]");
    const bar = $("[data-preloader-bar]");
    const panels = $$("[data-preloader-panel]");
    const inner = $("[data-preloader-inner]");
    const label = inner?.querySelector(".preloader-rec");
    const letters = $$("[data-wm-letter]", $(".hero-wm") ?? document);

    gsap.set(letters, { drawSVG: "0%" });
    // Hero content stays painted from the first frame (good for LCP) — the intro only moves it into place.
    gsap.set("[data-hero-in], .hero-foot > span", { y: 28 });

    const count = { f: 0 };
    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((res) => {
        const img = $<HTMLImageElement>(".hero-media img");
        if (!img || img.complete) return res();
        img.addEventListener("load", () => res(), { once: true });
        img.addEventListener("error", () => res(), { once: true });
        setTimeout(res, 1200);
      }),
    ]);

    const tl = gsap.timeline({ paused: true });
    tl.to(count, {
      f: 24,
      duration: 0.8,
      ease: "none",
      onUpdate: () => tc && (tc.textContent = timecode(Math.floor(count.f))),
    })
      .to(bar, { scaleX: 1, duration: 0.8, ease: "power2.inOut" }, 0)
      .add(() => {
        if (label) label.lastChild!.textContent = " REC";
      })
      .to(inner, { autoAlpha: 0, duration: 0.35, ease: "power2.in" }, "+=0.15")
      .add(() => {
        onRecord();
        lenis.start();
      }, "<")
      .to(panels[0], { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "<")
      .to(panels[1], { yPercent: 100, duration: 1.1, ease: "expo.inOut" }, "<")
      .set(pre, { autoAlpha: 0, pointerEvents: "none" })
      .to(letters, { drawSVG: "100%", duration: 1.3, stagger: 0.08, ease: "power3.inOut" }, "<-0.55")
      .fromTo(".hero-wm [data-wm-flash]", { opacity: 0.9 }, { opacity: 0, duration: 0.9, ease: "power2.out" }, "<0.55")
      .to("[data-hero-in], .hero-foot > span", { y: 0, duration: 1.2, stagger: 0.1, ease: "expo.out" }, "<-0.3");

    if (pre) pre.style.animation = "none"; // JS owns it now (CSS failsafe off)
    ready.then(() => tl.play());
    return tl;
  }
}

function magnetics() {
  if (!matchMedia("(pointer: fine)").matches) return () => {};
  const offs: Array<() => void> = [];
  $$("[data-magnetic]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.28);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.set(el, { clearProps: "x,y" });
    });
  });
  return () => offs.forEach((f) => f());
}

function cursor() {
  const el = $("[data-cursor-el]");
  if (!el || !matchMedia("(pointer: fine)").matches) return () => {};
  const label = $("[data-cursor-label]", el);
  const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
  const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
  gsap.set(el, { scale: 0.35 });
  const move = (e: PointerEvent) => {
    xTo(e.clientX);
    yTo(e.clientY);
    const t = (e.target as Element).closest<HTMLElement>("[data-cursor], a, button");
    const text = t?.dataset.cursor ?? "";
    el.classList.toggle("has-label", Boolean(text));
    if (label) label.textContent = text;
    gsap.to(el, { scale: text ? 1 : t ? 0.6 : 0.35, duration: 0.35, overwrite: "auto" });
  };
  window.addEventListener("pointermove", move);
  return () => window.removeEventListener("pointermove", move);
}
