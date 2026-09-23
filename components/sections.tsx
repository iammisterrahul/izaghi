import Image from "next/image";
import { elements, manifesto, perspectives, reel, services, site } from "@/lib/content";
import { GlyphG, Seal, Wordmark } from "./brand/Wordmark";
import { Icon } from "./brand/Icon";
import { ReelButton } from "./ReelButton";

export function Hero() {
  return (
    <section id="top" className="s-hero" data-section="hero" data-label="SC.01 — THE BEGINNING">
      <div className="hero-media" data-hero-media>
        <Image
          src="/media/hero.jpg"
          alt="Portrait of a woman in a red hood and clear glasses, lit in deep red"
          fill
          preload
          sizes="100vw"
        />
      </div>
      <div className="hero-leak" aria-hidden="true" />
      <div className="hero-shade" aria-hidden="true" data-hero-shade />
      <div className="hero-inner" data-hero-inner>
        <p className="kicker hero-eyebrow" data-hero-in>
          Media Production Studio
        </p>
        <h1 className="hero-title">
          <span className="sr-only">IZAGHI — Media Production Studio</span>
          <Wordmark className="hero-wm" anchor="hero" title="" />
        </h1>
        <p className="hero-tag" data-hero-in>
          {site.tagline}
        </p>
      </div>
      <div className="hero-foot" data-hero-fade>
        <span>Film / Photography / Creative Direction</span>
        <span className="scroll-cue">Scroll to record</span>
        <span>Est. {site.founded}</span>
      </div>
    </section>
  );
}

export function Manifesto() {
  return (
    <section id="manifesto" className="s-manifesto" data-section="manifesto" data-label="SC.02 — MANIFESTO">
      <div className="man-bg-seal" aria-hidden="true" data-parallax="-12">
        <Seal />
      </div>
      <div className="container man-grid" data-man>
        <div className="man-rail" aria-hidden="true">
          <span className="man-line" data-man-line />
          <span className="anchor-dot man-tip" data-anchor="manifesto" data-man-tip />
        </div>
        <div className="man-copy">
          <p className="kicker">Manifesto</p>
          <h2 className="man-lead" data-split>
            {manifesto.lead}
          </h2>
          <div className="man-body">
            {manifesto.body.map((p) => (
              <p key={p} data-split>
                {p}
              </p>
            ))}
          </div>
          <p className="man-close" data-split>
            Through film, photography, creative direction, and visual storytelling, IZAGHI transforms moments into{" "}
            <strong>perspectives and perspectives into stories.</strong>
          </p>
          <p className="man-sign" data-reveal>
            IZAGHI. <span className="accent">●</span> The perspective beyond the frame.
          </p>
        </div>
      </div>
      <figure className="man-figure" data-clip-reveal>
        <Image
          src="/media/studio.jpg"
          alt="An editor at work in the IZAGHI post-production suite, cameras and monitors glowing red"
          fill
          sizes="(min-width: 1440px) 1340px, 100vw"
          data-parallax-img
        />
        <figcaption>INT. IZAGHI STUDIO — NIGHT</figcaption>
      </figure>
    </section>
  );
}

function SlashedZero() {
  return (
    <svg viewBox="0 0 78 92" className="persp-zero" fill="none" aria-hidden="true">
      <rect x="5" y="5" width="68" height="82" rx="14" stroke="currentColor" strokeWidth="10" />
      <path d="M12 80L66 12" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
    </svg>
  );
}

export function Perspectives() {
  return (
    <section
      id="perspectives"
      className="s-persp"
      data-section="perspectives"
      data-label="SC.03 — SIX PERSPECTIVES"
      aria-labelledby="persp-title"
    >
      <div className="persp-stage" data-persp-stage>
        <header className="persp-head">
          <p className="kicker">Six perspectives</p>
          <h2 id="persp-title" className="h2">
            The first five are perspectives we experience. <em>The sixth is the one we discover.</em>
          </h2>
        </header>
        <div className="persp-body">
          <div className="persp-counter" aria-hidden="true">
            <SlashedZero />
            <span className="persp-digits">
              <span data-persp-digits>
                {perspectives.map((p) => (
                  <span key={p.n}>{p.n.slice(1)}</span>
                ))}
              </span>
            </span>
          </div>
          <ol className="persp-list">
            {perspectives.map((p) => (
              <li key={p.n} className="persp-item" data-persp-item>
                <span className="persp-n" aria-hidden="true">{p.n}</span>
                <h3>{p.title}</h3>
                <p>{p.line}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="persp-track" aria-hidden="true">
          <span className="persp-track-fill" data-persp-fill />
          {perspectives.map((p, i) => (
            <span key={p.n} className="persp-node">
              <b>{p.n}</b>
              <span className="anchor-dot" data-anchor={`p${i + 1}`} />
            </span>
          ))}
        </div>
        <div className="persp-lens" data-persp-lens>
          <Image
            src="/media/silhouette.jpg"
            alt="Silhouette of a figure standing in a shaft of red light"
            fill
            sizes="100vw"
          />
          <div className="lens-copy" data-lens-copy>
            <GlyphG className="lens-g" />
            <p className="kicker">Perspective 06</p>
            <h3>The sixth perspective.</h3>
            <p>The one that exists beyond the obvious.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section
      id="services"
      className="s-services"
      data-section="services"
      data-label="SC.04 — SERVICES"
      aria-labelledby="svc-title"
    >
      <div className="svc-stage" data-svc-stage>
        <header className="container">
          <p className="kicker">What we do</p>
          <h2 id="svc-title" className="svc-title">
            Ideas <span>/</span> Imagery <span>/</span> Impact
          </h2>
        </header>
        <div className="svc-viewport">
          <ul className="svc-track" data-svc-track>
            {services.map((s, i) => (
              <li key={s.n} className="svc-card" data-svc-card>
                <figure>
                  <Image src={s.image} alt={s.alt} fill sizes="(min-width: 900px) 460px, 100vw" />
                </figure>
                <div className="svc-body">
                  <div className="svc-meta">
                    <span>{s.n}</span>
                    <span className="anchor-dot" data-anchor={`svc${i + 1}`} />
                  </div>
                  <Icon name={s.icon} className="svc-icon" />
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="svc-rule" aria-hidden="true" data-svc-rule>
          <span className="svc-rule-line" />
          <span className="svc-rule-fill" data-svc-fill />
          {services.map((s, i) => (
            <span
              key={s.n}
              className="svc-tick"
              style={{ left: `${(i / (services.length - 1)) * 100}%` }}
            >
              00:0{i}:00
            </span>
          ))}
          <span className="anchor-dot svc-playhead" data-anchor="services" data-svc-playhead />
        </div>
      </div>
    </section>
  );
}

export function Reel() {
  return (
    <section id="reel" className="s-reel" data-section="reel" data-label="SC.05 — SHOWREEL" aria-labelledby="reel-title">
      <div className="reel-stage" data-reel-stage>
        <div className="reel-intro" data-reel-intro>
          <p className="kicker">Showreel {site.founded}</p>
          <h2 id="reel-title" className="h2">
            Press record on <em>the sixth perspective.</em>
          </h2>
          <span className="anchor-dot reel-anchor" data-anchor="reel" />
        </div>
        <div className="reel-window" data-reel-window>
          {reel.src ? (
            <video src={reel.src} poster={reel.poster} muted loop playsInline preload="none" data-reel-teaser />
          ) : (
            <Image src={reel.poster} alt="" fill sizes="100vw" data-reel-poster />
          )}
          <div className="reel-hud" aria-hidden="true">
            <span>● REC</span>
            <span>IZAGHI — REEL {site.founded}</span>
            <span>4K / 24</span>
          </div>
          <ReelButton />
        </div>
      </div>
    </section>
  );
}

function ElementMark({ mark }: { mark: string }) {
  if (mark === "dot") return <span className="dot" />;
  if (mark === "g") return <GlyphG />;
  return (
    <span className="seal-mini">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/seal-320.webp" alt="" width={320} height={474} loading="lazy" decoding="async" />
    </span>
  );
}

export function Craft() {
  return (
    <section id="craft" className="s-craft" data-section="craft" data-label="SC.06 — THE SEAL" data-light aria-labelledby="craft-title">
      <div className="craft-stage" data-craft-stage>
        <div className="craft-hero">
          <div className="craft-seal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/brush.webp" alt="" className="craft-brush" width={572} height={494} loading="lazy" data-craft-brush />
            <span className="anchor-dot craft-anchor" data-anchor="craft" />
            <span data-craft-seal>
              <Seal block />
            </span>
          </div>
          <div className="craft-copy">
            <p className="kicker">Craft</p>
            <h2 id="craft-title" className="h2" data-split>
              The seal of craftsmanship.
            </h2>
            <p className="lede" data-reveal>
              Inspired by the hanko of a Japanese craftsman, the イサギ seal closes every IZAGHI production — a quiet
              promise that every frame was made with intent, by hand, and with care.
            </p>
          </div>
        </div>
        <ul className="craft-elements">
          {elements.map((e) => (
            <li key={e.title} className="craft-el" data-reveal>
              <span className="craft-mark">
                <ElementMark mark={e.mark} />
              </span>
              <div>
                <h3>{e.title}</h3>
                <p>{e.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="s-contact" data-section="contact" data-label="SC.07 — START RECORDING" aria-labelledby="contact-title">
      <div className="contact-media" aria-hidden="true">
        <Image src="/media/finale.jpg" alt="" fill sizes="100vw" />
      </div>
      <div className="container contact-inner">
        <p className="kicker">Contact</p>
        <h2 id="contact-title" className="contact-title" data-split>
          Every story starts with a <em>record.</em>
        </h2>
        <a className="cta-rec" href={`mailto:${site.email}?subject=New%20project%20with%20IZAGHI`} data-magnetic>
          <span className="cta-dot">
            <span className="anchor-dot" data-anchor="contact" />
          </span>
          Start a project
        </a>
        <div className="contact-meta">
          <div data-reveal>
            <h3>Write to us</h3>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <div data-reveal>
            <h3>Studios</h3>
            {site.locations.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <div data-reveal>
            <h3>Follow</h3>
            {site.socials.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <footer className="container footer">
        <Wordmark className="footer-wm" anchor="footer" title="" />
        <div className="footer-row">
          <span>© {site.founded} IZAGHI · イサギ</span>
          <span>{site.tagline}</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </section>
  );
}
