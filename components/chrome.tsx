import { nav, site } from "@/lib/content";
import { Wordmark } from "./brand/Wordmark";

export function Header() {
  return (
    <header className="header">
      <a href="#top" className="header-logo" aria-label={`${site.name} — back to top`}>
        <Wordmark title="" />
      </a>
      <nav className="header-nav" aria-label="Primary">
        {nav.map((n) => (
          <a key={n.href} href={n.href}>
            {n.label}
          </a>
        ))}
      </nav>
      <a href="#contact" className="header-cta" data-magnetic>
        <i aria-hidden="true" />
        Start a project
      </a>
    </header>
  );
}

/** Camera viewfinder overlay: corner brackets, REC state, scroll-driven timecode, scene label. */
export function Hud() {
  return (
    <div className="hud" aria-hidden="true" data-hud>
      <span className="vf vf-tl" />
      <span className="vf vf-tr" />
      <span className="vf vf-bl" />
      <span className="vf vf-br" />
      <div className="hud-bl">
        <span className="hud-state">
          <i />
          <b data-hud-state>REC</b>
        </span>
        <span className="hud-tc" data-hud-tc>
          00:00:00:00
        </span>
      </div>
      <div className="hud-br" data-hud-label>
        SC.01 — THE BEGINNING
      </div>
    </div>
  );
}

export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true" data-preloader>
      <div className="preloader-panel" data-preloader-panel />
      <div className="preloader-panel" data-preloader-panel />
      <div className="preloader-inner" data-preloader-inner>
        <div className="preloader-rec">
          <span className="anchor-dot" data-anchor="boot" style={{ ["--d" as string]: "12px" }} />
          STANDBY
        </div>
        <div className="preloader-tc" data-preloader-tc>
          00:00:00:00
        </div>
        <div className="preloader-bar">
          <i data-preloader-bar />
        </div>
      </div>
    </div>
  );
}

/** The storyteller: one record dot (+ comet trail) that travels the whole page. */
export function RecDot() {
  return (
    <div className="recdot" aria-hidden="true" data-recdot>
      <span className="recdot-trail" />
      <span className="recdot-trail" />
      <span className="recdot-trail" />
      <span className="recdot-core" />
    </div>
  );
}

export function Cursor() {
  return (
    <div className="cursor" aria-hidden="true" data-cursor-el>
      <span data-cursor-label />
    </div>
  );
}
