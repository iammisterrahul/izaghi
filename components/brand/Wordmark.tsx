// IZAGHI wordmark rebuilt from the brand "logo construction" grid:
// rounded monoline strokes, crossbar-less A holding the red record dot, イサギ seal.
type Props = {
  className?: string;
  /** Marks the A-dot as a storyline anchor for the travelling record dot. */
  anchor?: string;
  seal?: boolean;
  title?: string;
};

export const LETTERS = [
  "M6 6V94", // I
  "M47 6H160Q178 6 168 18L58 83Q46 94 64 94H176", // Z
  "M198 94L262 8L326 94", // A
  "M480 6H388A40 40 0 0 0 348 46V54A40 40 0 0 0 388 94H459A21 21 0 0 0 459 52H402", // G
  "M506 6V94M613 6V94M506 52H613", // H
  "M644 6V94", // I
];

export function Wordmark({ className, anchor, seal = true, title = "IZAGHI" }: Props) {
  return (
    <svg
      viewBox={seal ? "-8 -28 796 156" : "-8 -8 664 116"}
      className={className}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      fill="none"
    >
      <g
        stroke="currentColor"
        strokeWidth="10.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        data-wm-letters
      >
        {LETTERS.map((d, i) => (
          <path key={i} d={d} data-wm-letter />
        ))}
      </g>
      <circle cx="262" cy="80" r="9" fill="var(--rec)" data-anchor={anchor} data-wm-dot />
      {seal && (
        <g data-wm-seal>
          <image href="/media/seal-320.webp" x="680" y="-26" width="102" height="151" />
          {/* "stamp" ink flash — animated instead of the image so the seal stays a stable LCP paint */}
          <rect x="682" y="-24" width="98" height="147" rx="12" fill="var(--rec)" opacity="0" data-wm-flash style={{ mixBlendMode: "multiply" }} />
        </g>
      )}
    </svg>
  );
}

export function Monogram({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path
        d="M18 76L50 30L82 76"
        fill="none"
        stroke={inverted ? "var(--mud)" : "currentColor"}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="68" r="6.5" fill="var(--rec)" />
    </svg>
  );
}

/** Stand-alone G — "the six-like G", the sixth perspective. */
export function GlyphG({ className }: { className?: string }) {
  return (
    <svg viewBox="340 -2 148 104" className={className} aria-hidden="true" fill="none">
      <path
        d={LETTERS[3]}
        stroke="currentColor"
        strokeWidth="10.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        data-draw
      />
    </svg>
  );
}

export function Seal({ className, block = false }: { className?: string; block?: boolean }) {
  return (
    <span className={`seal ${block ? "seal--block" : ""} ${className ?? ""}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/seal-640.webp" alt="" width={640} height={947} loading="lazy" decoding="async" />
    </span>
  );
}
