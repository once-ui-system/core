import type { LandingPlan } from "./plan.js";

// One worked plan per structure, for three demo products. They pass the
// check, they are what the tests and the dev page render, and they show a
// model what a finished plan looks like. Each names artwork the app draws:
// the plan never holds the artwork itself.

/** Fjell, a booking desk for mountain huts: the Scene structure. */
export const sceneExamplePlan: LandingPlan = {
  version: 1,
  product: "Fjell",
  world: {
    place: "a mountain hut's front desk at dawn: bunks filling, the weather board, the trail log",
    vibe: "cold air, early light, quiet competence",
    vocabulary: ["bunk", "trail", "hut book", "first light"],
  },
  structure: "scene",
  style: {
    theme: "dark",
    brandSeed: "#3d8bfd",
    accentSeed: "#f2a541",
    fonts: { heading: "var(--font-heading)" },
  },
  sections: [
    {
      id: "top",
      type: "hero",
      layout: "centered",
      artwork: "hut-day",
      props: {
        eyebrow: "For huts above the tree line",
        title: "The hut book, kept for you.",
        description:
          "Fjell takes the bunk requests, watches the weather and tells the next hut who is on the trail. You open the door at first light.",
        primaryLabel: "Open your hut book",
        primaryHref: "#start",
        secondaryLabel: "See a day",
        secondaryHref: "#day",
      },
    },
    {
      id: "day",
      type: "features",
      layout: "cards",
      props: {
        title: "What Fjell does before you wake",
        items: [
          {
            icon: "calendar",
            title: "Bunks",
            description: "Requests come in at night; the hut book fills itself.",
          },
          {
            icon: "mountains",
            title: "Weather",
            description: "A storm on the pass moves the morning's departures.",
          },
          {
            icon: "map",
            title: "The trail",
            description: "The next hut knows who left and when to expect them.",
          },
        ],
      },
    },
    {
      id: "season",
      type: "stats",
      layout: "row",
      props: {
        items: [
          { value: "38", label: "huts on Fjell" },
          { value: "212k", label: "bunk nights booked" },
          { value: "0", label: "radio calls to confirm" },
        ],
      },
    },
    {
      id: "questions",
      type: "faq",
      layout: "grid",
      props: {
        title: "Before the season",
        items: [
          {
            question: "Does it work without signal?",
            answer: "The desk keeps the book offline and syncs when the line comes back.",
          },
          {
            question: "Can guests book from the valley?",
            answer: "Yes, from the hut's own page; you approve each request.",
          },
          {
            question: "What does it cost?",
            answer: "One price per bunk per season. Nothing per booking.",
          },
        ],
      },
    },
    {
      id: "start",
      type: "cta",
      layout: "banner",
      props: {
        title: "Open the hut book before the snow melts",
        primaryLabel: "Start the season",
        primaryHref: "#",
      },
    },
  ],
};

/** Ember, the Friday update written from the week's work: the Editorial structure. */
export const editorialExamplePlan: LandingPlan = {
  version: 1,
  product: "Ember",
  world: {
    place:
      "a newsroom on Friday afternoon: the week's work filed by four desks, the update going to press",
    vibe: "printed, dry, unhurried",
    vocabulary: ["edition", "desk", "press", "proof"],
  },
  structure: "editorial",
  style: {
    theme: "light",
    brandSeed: "#c2410c",
    fonts: { heading: "Georgia, 'Times New Roman', serif" },
  },
  masthead: ["Vol. III · No. 47", "Friday edition", "Goes to press 16:00"],
  sections: [
    {
      id: "front",
      type: "hero",
      layout: "editorial",
      artwork: "proof-sheet",
      props: {
        eyebrow: "Weekly edition · for product teams of 3 to 30",
        title: "Friday's update, already written.",
        description:
          "Ember reads what moved in your tools this week, drafts a short note in your team's voice, and sends it once your lead approves. No status meeting.",
        primaryLabel: "Start this Friday, free",
        primaryHref: "#rates",
        secondaryLabel: "How it's printed",
        secondaryHref: "#printed",
      },
    },
    {
      id: "corrections",
      type: "about",
      layout: "split",
      label: "Corrections",
      props: {
        title: "We regret the meeting.",
        body: "For months this team held a 45-minute status meeting every Monday to read out things already written down.\n\nEmber gives the afternoon back and keeps everyone informed: one short note, written from the work itself.",
      },
    },
    {
      id: "printed",
      type: "features",
      layout: "split",
      label: "How it's printed",
      props: {
        title: "The press schedule.",
        description: "Two minutes of setup, then the same run every Friday afternoon.",
        items: [
          {
            title: "15:30 · Ember reads the week",
            description: "Merges, tickets that moved or slipped, threads that settled.",
          },
          {
            title: "15:58 · A draft in your voice",
            description: "Short and plain, the way your team already writes.",
          },
          {
            title: "16:00 · A lead signs the proof",
            description: "Edit a line if you like. Nothing goes out without that yes.",
          },
          {
            title: "16:01 · Delivered",
            description: "To the team channel and by email. Monday starts without a meeting.",
          },
        ],
      },
    },
    {
      id: "desks",
      type: "stats",
      layout: "strip",
      label: "Our correspondents",
      props: {
        title: "Four desks file. Ember edits.",
        items: [
          { value: "4", label: "desks read" },
          { value: "2 min", label: "to set up" },
          { value: "30 days", label: "then the drafts are pulped" },
        ],
      },
    },
    {
      id: "rates",
      type: "pricing",
      layout: "list",
      label: "Subscription rates",
      props: {
        title: "Clip and keep.",
        items: [
          {
            name: "Free edition",
            price: "$0",
            period: "up to 5 people",
            features: "Every tool\nA draft every Friday",
          },
          {
            name: "Team edition",
            price: "$8",
            period: "per person, per month",
            features: "Teams of 6 to 30\nKept for 30 days",
            highlighted: true,
          },
        ],
      },
    },
    {
      id: "press",
      type: "cta",
      layout: "minimal",
      label: "End of this week's edition",
      props: {
        title: "Go to press.",
        description:
          "Connect your tools today; the first edition lands on your lead's desk this Friday.",
        primaryLabel: "Start this Friday, free",
        primaryHref: "#",
      },
    },
  ],
};

/** Halden & Co, bookkeeping that closes a studio's month: the Document structure. */
export const documentExamplePlan: LandingPlan = {
  version: 1,
  product: "Halden & Co",
  world: {
    place: "a studio's month-end on paper: the ledger closed, receipts matched, the report signed",
    vibe: "precise, calm, a little formal",
    vocabulary: ["clause", "ledger", "close", "signature"],
  },
  structure: "document",
  style: {
    theme: "light",
    brandSeed: "#1f5c4a",
    fonts: { heading: "Georgia, 'Times New Roman', serif" },
  },
  sections: [
    {
      id: "preamble",
      type: "hero",
      layout: "split",
      artwork: "month-report",
      props: {
        eyebrow: "§ 0 · Preamble",
        title: "Your month, closed and signed.",
        description:
          "Halden & Co keeps a small studio's books: every receipt matched, the month closed by the fifth, a one-page report you can read in a minute.",
        primaryLabel: "Book a first close",
        primaryHref: "#sign",
        secondaryLabel: "Read a report",
        secondaryHref: "#report",
      },
    },
    {
      id: "receipts",
      type: "features",
      layout: "split",
      label: "Receipts",
      note: "Every one, matched",
      props: {
        title: "Nothing waits in a shoebox.",
        description: "Forward a receipt, photograph it or let the bank feed bring it in.",
        items: [
          {
            title: "1.1 Matched",
            description: "Each receipt finds its payment, or we ask you about it.",
          },
          { title: "1.2 Kept", description: "Ten years, as the law asks, searchable by amount." },
        ],
      },
    },
    {
      id: "close",
      type: "stats",
      layout: "row",
      label: "The close",
      note: "By the fifth",
      props: {
        title: "The month, closed on a date you can plan around.",
        items: [
          { value: "5th", label: "of every month" },
          { value: "1 page", label: "report" },
          { value: "0", label: "spreadsheets to fill" },
        ],
      },
    },
    {
      id: "report",
      type: "about",
      layout: "stacked",
      label: "The report",
      note: "Read in a minute",
      props: {
        title: "One page, signed by the person who kept it.",
        body: "What came in, what went out, what you owe and when. Plain words, the figures beside them.\n\nQuestions go to the same person every month.",
      },
    },
    {
      id: "terms",
      type: "pricing",
      layout: "list",
      label: "Terms",
      note: "Fixed fee",
      props: {
        title: "One fee a month, agreed in advance.",
        items: [
          {
            name: "Studio",
            price: "€190",
            period: "/ month",
            features: "Up to 80 entries\nMonthly close and report",
          },
          {
            name: "Practice",
            price: "€340",
            period: "/ month",
            features: "Up to 250 entries\nPayroll for five",
          },
        ],
      },
    },
    {
      id: "sign",
      type: "cta",
      layout: "minimal",
      label: "Signatures",
      props: {
        title: "Sign here, and we close next month.",
        primaryLabel: "Book a first close",
        primaryHref: "#",
        secondaryLabel: "Write to us",
        secondaryHref: "#",
      },
    },
  ],
};

/** The worked plans, by structure. */
export const landingExamplePlans = {
  scene: sceneExamplePlan,
  editorial: editorialExamplePlan,
  document: documentExamplePlan,
} as const;
