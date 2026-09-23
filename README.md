# IZAGHI — studio site

Single-page cinematic site for IZAGHI (イサギ), a media production studio. Built from the brand guidelines PDF.

**Stack:** Next.js 16 (App Router, fully static) · Tailwind v4 · GSAP 3.15 (ScrollTrigger, SplitText, DrawSVG) · Lenis.

```bash
npm run dev      # http://localhost:3000
npm run build && npm start
```

## The red dot storyline

One record dot (`components/chrome.tsx → RecDot`) travels the whole page, driven by
`lib/motion/director.ts`. Each section registers a **stop**: a scroll range and a target
(`[data-anchor="…"]` element, read live every frame). Between stops the dot flies an eased arc
with a comet trail.

| Stop | What the dot does |
| --- | --- |
| Preloader | `● STANDBY → REC` timecode, then the dot flies into the hero |
| Hero | Sits in the A of the wordmark |
| Manifesto | Becomes the tip of the red line that writes the manifesto |
| Perspectives | Steps 01 → 06, then opens the lens onto the sixth perspective |
| Services | Playhead on the horizontal timeline |
| Reel | Swells and opens into the showreel frame |
| Craft | Squares off and stamps the イサギ seal |
| Contact → Footer | Blinks in the CTA, then returns home into the footer wordmark's A |

The scene choreography lives in `lib/motion/index.ts`, rebuilt per breakpoint via `gsap.matchMedia`.

**Progressive enhancement:** the page is fully readable with no JS or with `prefers-reduced-motion`.
The static layout shows a dot at every anchor. Add `?motion=off` to preview that mode.

## Brand tokens (`app/globals.css`)

Deep Charcoal `#0b0b0f` · Obsidian `#0a0a0a` · Mud White `#f6f4ef` · Vermilion `#a83727` ·
Record red `#e33222`. Sora is the primary typeface and Orbitron the secondary. The PDF lists Vermilion as
`#e342e4`, which is a typo (that value is magenta), so the hexes above were sampled from the swatches.

## Assets

`public/media/*` were extracted from the brand PDF. Its pages are flattened images, so the logo
was painted out of the hero and finale portraits, and the seal and brush were cut out as alpha images.
The wordmark is rebuilt as SVG from the logo-construction page (`components/brand/Wordmark.tsx`).

## Open items (client)

- [ ] **Vector logo files**: swap them into `Wordmark.tsx` / `app/icon.svg`
- [ ] **Showreel**: put it in `public/media/` and set `reel.src` in `lib/content.ts` (this turns on playback and the `VideoObject` schema)
- [ ] Confirm studio location(s), email, socials and domain in `lib/content.ts` (the PDF shows Kerala, Dubai and the UAE)
- [ ] Real photography: current imagery comes from the brand-book mockups
