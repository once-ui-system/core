import type { SectionType } from "@once-ui-system/blocks";

// One demo brand (Fjell, mountain gear) across every section, so the sheets
// compare layouts, not copy. Lengths are what a real site writes, not the
// schema's one-line starters.

// Drawn mountain scenes (public/images/sheets), so the layouts are judged on
// a calm picture rather than a busy UI screenshot.
const photos = [
  "/images/sheets/ridge-dawn.jpg",
  "/images/sheets/portrait-snow.jpg",
  "/images/sheets/ridge-day.jpg",
  "/images/sheets/ridge-dusk.jpg",
  "/images/sheets/portrait-dawn.jpg",
  "/images/sheets/ridge-snow.jpg",
];

const actions = {
  primaryLabel: "Shop the range",
  primaryHref: "#",
  secondaryLabel: "Our story",
  secondaryHref: "#",
};

export const sheetContent: Record<SectionType, Record<string, unknown>> = {
  hero: {
    eyebrow: "Fjell · Winter 2026",
    title: "Gear for long days in the mountains",
    description:
      "Packs, shells and boots, tested on the ridges where we live and repaired for free for as long as you own them.",
    ...actions,
    image: "/images/sheets/ridge-dawn.jpg",
    imageAlt: "A ridge at dawn",
  },
  features: {
    eyebrow: "Why Fjell",
    title: "Made for the tenth season, not the first",
    description: "Everything we make is built to be worn hard, fixed and passed on.",
    items: [
      { icon: "mountains", title: "Tested on ridges", description: "Every piece spends a winter on our home peaks before it ships." },
      { icon: "wrench", title: "Free repairs", description: "Send it back torn and we stitch it, for as long as you own it." },
      { icon: "leaf", title: "Recycled shells", description: "Our outer fabrics are 80% recycled nylon, dyed without water." },
      { icon: "truck", title: "Carbon-neutral shipping", description: "Ground freight across Europe, offset at the source." },
      { icon: "weight", title: "Light where it counts", description: "Our 30 L pack weighs 860 g and still carries a full rack." },
      { icon: "people", title: "Guides on call", description: "Ask a mountain guide about sizing or routes, any weekday." },
    ],
  },
  about: {
    eyebrow: "Our story",
    title: "Three climbers and a sewing machine",
    body: "Fjell started in a garage in Tromsø in 2014, patching our own packs between trips.\n\nToday we are twenty-two people, and the first pack we sold still comes back to us every spring for a check-up.",
    image: "/images/sheets/portrait-snow.jpg",
    imageAlt: "The workshop",
    ...actions,
  },
  stats: {
    eyebrow: "In numbers",
    title: "Twelve winters on the ridge",
    items: [
      { value: "12", label: "Winters tested", description: "Every design spends one on our home peaks." },
      { value: "38k", label: "Repairs done", description: "Free, for as long as you own the piece." },
      { value: "80%", label: "Recycled fabric", description: "Across every shell we make." },
      { value: "4.9", label: "Average rating", description: "From 6,200 reviews." },
    ],
  },
  gallery: {
    eyebrow: "In the field",
    title: "Where our gear goes",
    items: photos.map((image, index) => ({ image, alt: `Field photo ${index + 1}`, caption: `Field photo ${index + 1}` })),
  },
  testimonials: {
    eyebrow: "Reviews",
    title: "What climbers say",
    items: [
      { quote: "Six winters in and my shell still beads water like the day I bought it. When the zip went they fixed it in a week.", name: "Ingrid Solberg", role: "Mountain guide, Lofoten" },
      { quote: "The lightest pack I have carried that still takes a full rack and a rope.", name: "Tomás Ruiz", role: "Alpinist" },
      { quote: "I sent back a torn jacket expecting a bill. It came back mended with a note.", name: "Anna Kovács", role: "Ski tourer" },
    ],
  },
  team: {
    eyebrow: "The people",
    title: "Who makes Fjell",
    items: [
      { name: "Dóra Szabó", role: "Founder, design", bio: "Sews the first sample of every pack herself." },
      { name: "Máté Kovács", role: "Workshop lead", bio: "Runs repairs and knows every zip we have used." },
      { name: "Ingrid Solberg", role: "Field testing", bio: "Guides in Lofoten and breaks our gear for a living." },
      { name: "Lars Berg", role: "Materials", bio: "Finds fabrics that survive the tenth season." },
    ],
  },
  pricing: {
    eyebrow: "Membership",
    title: "Join the Fjell club",
    description: "Members get repairs first, early drops and rental gear on trips.",
    items: [
      { name: "Trail", price: "€0", period: "/ year", features: "Free repairs\nMember newsletter", ctaLabel: "Join free", ctaHref: "#" },
      { name: "Ridge", price: "€49", period: "/ year", features: "Everything in Trail\nEarly access to drops\n10% off rentals", badge: "Popular", highlighted: true, ctaLabel: "Join Ridge", ctaHref: "#" },
      { name: "Summit", price: "€129", period: "/ year", features: "Everything in Ridge\nFree rentals\nOne guided day a year", ctaLabel: "Join Summit", ctaHref: "#" },
    ],
  },
  faq: {
    eyebrow: "Questions",
    title: "Before you buy",
    items: [
      { question: "How do free repairs work?", answer: "Send the piece back with the prepaid label. We mend it and post it back, usually within ten days." },
      { question: "Do you ship outside Europe?", answer: "Not yet. We ship to every EU country, Norway, Switzerland and the UK." },
      { question: "How do I pick a pack size?", answer: "Measure your back from the base of the neck to the top of the hips; our size chart does the rest." },
      { question: "Can I return something I have worn?", answer: "Within 60 days, if it has been on a trail and not a summit, yes." },
    ],
  },
  logos: {
    eyebrow: "As seen in",
    title: "Trusted on the ridge",
    // Wordmarks of the demo brands, drawn as plain SVG text.
    items: ["fjell", "halden-co", "ember", "tarn", "lumen", "crux"].map((name) => ({
      src: `/images/sheets/logos/${name}-light.svg`,
      srcDark: `/images/sheets/logos/${name}-dark.svg`,
      href: "#",
    })),
  },
  cta: {
    eyebrow: "Winter 2026",
    title: "Ready for the tenth season?",
    description: "The winter range is out now, with free repairs for as long as you own it.",
    ...actions,
    image: "/images/sheets/ridge-dusk.jpg",
    imageAlt: "Snow on a ridge",
  },
  contact: {
    eyebrow: "Visit",
    title: "Come to the workshop",
    description: "Try packs on, bring a torn jacket, or just talk routes.",
    email: "hello@fjell.example",
    phone: "+47 77 60 00 00",
    address: "Storgata 12\n9008 Tromsø\nNorway",
    mapHref: "#",
    hours: "Mon–Fri 10:00–18:00\nSat 10:00–15:00",
    primaryLabel: "Book a fitting",
    primaryHref: "#",
  },
  comparison: {
    eyebrow: "Compare",
    title: "How our packs stack up",
    columns: ["Fjell 30", "Brand A", "Brand B"],
    measure: "Weight (g)",
    rows: [
      { label: "Weight", values: "860 g | 1,120 g | 990 g" },
      { label: "Volume", values: "30 L | 30 L | 28 L" },
      { label: "Free repairs", values: "Lifetime | 2 years | None" },
      { label: "Recycled fabric", values: "80% | 20% | 0%" },
    ],
    points: [
      { label: "2022", values: "980 | 1200 | 1050" },
      { label: "2023", values: "920 | 1180 | 1020" },
      { label: "2024", values: "890 | 1150 | 1000" },
      { label: "2025", values: "860 | 1120 | 990" },
    ],
    footnote: "Weights measured empty, medium size.",
  },
};
