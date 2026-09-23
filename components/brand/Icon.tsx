// Brand iconography: rounded line icons (camera, video, focus frame, play).
const paths: Record<string, React.ReactNode> = {
  camera: (
    <>
      <path d="M8 15a4 4 0 0 1 4-4h4l3-4h10l3 4h4a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z" />
      <circle cx="24" cy="24" r="7" />
    </>
  ),
  video: (
    <>
      <rect x="5" y="12" width="28" height="24" rx="4" />
      <path d="M33 21l10-6v18l-10-6" />
    </>
  ),
  focus: (
    <>
      <path d="M8 16V9a1 1 0 0 1 1-1h7M32 8h7a1 1 0 0 1 1 1v7M40 32v7a1 1 0 0 1-1 1h-7M16 40H9a1 1 0 0 1-1-1v-7" />
      <circle cx="24" cy="24" r="2.5" />
    </>
  ),
  play: (
    <>
      <path d="M12 7l28 17-28 17Z" />
      <path d="M20 20l6 4-6 4Z" />
    </>
  ),
  spark: (
    <>
      <path d="M24 6v10M24 32v10M6 24h10M32 24h10" />
      <circle cx="24" cy="24" r="3" />
    </>
  ),
};

export function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
