// Single source of truth for copy, links and SEO facts.
// TODO(client): confirm studio location, socials, email and the showreel file.

export const site = {
  name: "IZAGHI",
  katakana: "イサギ",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://izaghi.com",
  title: "IZAGHI — Media Production Studio | Film, Photography & Creative Direction",
  description:
    "IZAGHI is a media production studio built around perspective. Film, photography, creative direction, post production and creative tech — we search for the sixth perspective, the one beyond the frame.",
  tagline: "The perspective beyond the frame.",
  email: "hello@izaghi.com",
  locations: ["Kerala, India", "Dubai, UAE"],
  socials: [
    { label: "Instagram", href: "https://instagram.com/izaghi" },
    { label: "Vimeo", href: "https://vimeo.com/izaghi" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/izaghi" },
  ],
  founded: "2026",
} as const;

export const nav = [
  { label: "Manifesto", href: "#manifesto" },
  { label: "Perspectives", href: "#perspectives" },
  { label: "Services", href: "#services" },
  { label: "Reel", href: "#reel" },
  { label: "Contact", href: "#contact" },
] as const;

export const manifesto = {
  lead: "IZAGHI is a media production studio built around perspective.",
  body: [
    "We explore what is seen, how it is seen, what it makes us feel, what it means, and what we might otherwise miss.",
    "But our work doesn’t stop at observation. We search for the sixth perspective — the one that exists beyond the obvious.",
  ],
  close:
    "Through film, photography, creative direction, and visual storytelling, IZAGHI transforms moments into perspectives and perspectives into stories.",
};

export const perspectives = [
  { n: "01", title: "What is seen", line: "The frame, the light, the subject." },
  { n: "02", title: "How it is seen", line: "Lens, angle, distance, intent." },
  { n: "03", title: "What it makes us feel", line: "The pulse beneath the image." },
  { n: "04", title: "What it means", line: "Story, symbol, memory." },
  { n: "05", title: "What we might miss", line: "The detail at the edge of focus." },
  { n: "06", title: "The sixth perspective", line: "The one we discover — beyond the frame." },
] as const;

export const services = [
  {
    n: "01",
    title: "Film",
    icon: "video",
    body: "Brand films, commercials, music videos and documentaries — directed, shot and delivered in cinema quality.",
    image: "/media/stage.jpg",
    alt: "Cinematographer operating a cinema camera under red stage light",
  },
  {
    n: "02",
    title: "Photography",
    icon: "camera",
    body: "Campaign, editorial and portrait photography with a signature low-key, high-emotion light.",
    image: "/media/cap.jpg",
    alt: "Hooded figure in an IZAGHI cap lit in deep red",
  },
  {
    n: "03",
    title: "Creative Direction",
    icon: "focus",
    body: "Concept, art direction and visual identity — the idea behind every frame, held to one clear point of view.",
    image: "/media/posters.jpg",
    alt: "Three illuminated IZAGHI campaign posters on a night street",
  },
  {
    n: "04",
    title: "Post Production",
    icon: "play",
    body: "Edit, colour grade, sound and VFX. Where footage becomes a story and a story becomes a feeling.",
    image: "/media/studio.jpg",
    alt: "Editor grading footage in a dark red-lit post-production suite",
  },
  {
    n: "05",
    title: "Creative Tech",
    icon: "spark",
    body: "Motion, real-time and interactive content for screens, stages and the web.",
    image: "/media/wall.jpg",
    alt: "Visitor walking past a vermilion IZAGHI exhibition wall",
  },
] as const;

export const reel = {
  // Drop the showreel into /public/media and set src (mp4/webm) to enable playback + VideoObject schema.
  src: null as string | null,
  poster: "/media/stage.jpg",
  title: "IZAGHI Showreel 2026",
  duration: "PT1M30S",
};

export const elements = [
  { mark: "dot", title: "The Red Dot", body: "The record button. The moment everything begins." },
  { mark: "g", title: "The Six-like G", body: "The sixth perspective — the one that lies beyond." },
  { mark: "seal", title: "The Seal", body: "The seal of a Japanese craftsman. Our promise of craft." },
] as const;
