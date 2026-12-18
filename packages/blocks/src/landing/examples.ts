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
    object: "the hut book open on the desk at first light, the weather board beside it",
    form: "a front desk at dawn: the hut book, the weather board, the trail log",
  },
  structure: "scene",
  preset: { world: "nature", purpose: "product", rendering: "realistic" },
  style: {
    ctaHover: "pulse",
    theme: "dark",
    brandSeed: "#3d8bfd",
    accentSeed: "#f2a541",
    fonts: { heading: "var(--font-heading)" },
  },
  motion: {
    stage: {
      effect: "Aurora",
      props: { look: "realistic" },
      side: "right",
      fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.8, angle: -20 } },
    },
    show: "bento",
    moment: {
      effect: "Ocean",
      line: "The weather decides. Fjell tells everyone in time.",
      note: "A storm on the pass at 11:00 moves three parties before breakfast.",
      fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.9, angle: 10, seed: 4 } },
    },
    accents: ["reveal", "count", "tilt"],
  },
  sections: [
    {
      id: "top",
      type: "hero",
      layout: "centered",
      artwork: "hut-day",
      props: {
        badge: "New · Winter season opens 1 December",
        badgeHref: "#start",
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
        eyebrow: "Before first light",
        title: "The night shift, handled.",
        description:
          "Fjell fills the bunks, reads the weather and tells the next hut, so the morning starts already sorted.",
        items: [
          {
            icon: "calendar",
            artwork: "bunk-board",
            title: "Bunks",
            description: "Requests come in at night; the hut book fills itself.",
          },
          {
            icon: "mountains",
            artwork: "wind-board",
            title: "Weather",
            description: "A storm on the pass moves the morning's departures.",
          },
          {
            icon: "map",
            title: "The trail",
            description: "The next hut knows who left and when to expect them.",
          },
          {
            icon: "people",
            title: "Parties",
            description: "Who walks together, who needs a guide, who is new to the pass.",
          },
          {
            icon: "home",
            title: "The hut's page",
            description: "Guests book from the valley; you approve each bunk.",
          },
        ],
      },
    },
    {
      id: "season",
      type: "stats",
      layout: "row",
      props: {
        eyebrow: "One season",
        title: "Kept through storms.",
        description: "Thirty-eight huts keep their book on Fjell, signal or not.",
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
    object: "this week's proof sheet, marked up and waiting for the lead's yes",
    form: "a Friday newspaper: masthead, columns, corrections",
  },
  structure: "editorial",
  preset: { world: "paper", purpose: "documentation", rendering: "typographic" },
  motion: { accents: ["letter", "reveal", "count"] },
  style: {
    ctaHover: "rise",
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
    object: "the month's report on one sheet, signed at the foot",
    form: "a contract on paper: numbered clauses, a signature block",
  },
  structure: "document",
  preset: { world: "paper", purpose: "documentation", rendering: "realistic" },
  motion: {
    stage: {
      effect: "Topography",
      fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.85, grain: 0.55 } },
    },
    accents: ["reveal"],
  },
  style: {
    ctaHover: "sweep",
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
      id: "compared",
      type: "comparison",
      layout: "both",
      label: "Compared",
      note: "Measured over a year",
      props: {
        title: "Closed sooner, for less than the evenings it costs you.",
        columns: ["Halden & Co", "On your own", "A large firm"],
        measure: "Days to close",
        rows: [
          {
            label: "Month closed",
            note: "Median, last twelve months",
            values: "Day 5 | Day 19 | Day 11",
          },
          { label: "Receipts matched", note: "Without a question back", values: "97% | 71% | 88%" },
          { label: "Who signs", values: "Your keeper | You | A partner, by stamp" },
          { label: "Price", note: "Per month, 80 entries", values: "€190 | Your evenings | €420" },
        ],
        points: [
          { label: "Jan", values: "6 | 21 | 12" },
          { label: "Feb", values: "5 | 18 | 11" },
          { label: "Mar", values: "5 | 24 | 13" },
          { label: "Apr", values: "4 | 17 | 10" },
          { label: "May", values: "5 | 20 | 11" },
          { label: "Jun", values: "4 | 16 | 10" },
        ],
        footnote:
          "Days from the month's end to a signed report, for studios of two to ten people. Demo figures.",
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

/** Ember 4, launched like a premiere: the Cinema structure on a stage world. */
export const cinemaExamplePlan: LandingPlan = {
  version: 1,
  product: "Ember 4",
  world: {
    place:
      "the newsroom at 16:00 on a Friday: lights down, the edition locked, the send button under one finger",
    vibe: "hushed, then a reveal",
    vocabulary: ["edition", "press", "lights down", "premiere"],
    object: "an eclipse over the horizon as the edition goes out",
    form: "opening credits: lights down, scenes, the credits roll",
  },
  structure: "cinema",
  preset: { world: "stage", purpose: "launch", rendering: "realistic" },
  style: {
    ctaHover: "glow",
    theme: "dark",
    brandSeed: "#f59e0b",
    accentSeed: "#f8fafc",
    neutralSeed: "#0c0a09",
    fonts: { heading: "var(--font-heading)" },
  },
  motion: {
    stage: {
      effect: "Eclipse",
      props: { look: "realistic", framing: "horizon" },
      side: "behind",
      fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.5, grain: 0.45 } },
    },
    proof: "carousel",
    show: "pinned",
    moment: {
      effect: "LightPass",
      props: { y: 30 },
      line: "Friday, 16:00. The edition goes out by itself.",
      note: "Ember 4 premieres on 8 December.",
      fallback: {
        effect: "ParticleFx",
        props: { density: 160, color: "brand-on-background-weak", speed: "slow" },
      },
    },
    accents: ["letter", "reveal"],
  },
  sections: [
    {
      id: "titles",
      type: "hero",
      layout: "fullscreen",
      props: {
        eyebrow: "Ember 4 · premieres 8 December",
        title: "The week, written while you work.",
        description:
          "Ember reads the week's tickets, docs and threads and sets Friday's update in type. Your lead reads one page; you write nothing.",
        primaryLabel: "Save a seat",
        primaryHref: "#credits",
        secondaryLabel: "Watch the edition close",
        secondaryHref: "#press",
      },
    },
    {
      id: "press",
      type: "features",
      layout: "list",
      label: "How an edition closes",
      artwork: "edition-closing",
      props: {
        title: "Four acts, one Friday",
        items: [
          {
            icon: "inbox",
            title: "Monday: the notes come in",
            description:
              "Tickets closed, docs changed, decisions in threads, gathered as they happen.",
          },
          {
            icon: "edit",
            title: "Wednesday: the draft sets itself",
            description: "Ember writes the week as a story, in your team's own words and order.",
          },
          {
            icon: "eye",
            title: "Thursday: the proof",
            description: "The lead marks what matters. Nothing goes out unread.",
          },
          {
            icon: "send",
            title: "Friday 16:00: press",
            description: "One page lands in every inbox, and the week is closed.",
          },
        ],
      },
    },
    {
      id: "figures",
      type: "stats",
      layout: "row",
      label: "The first season",
      props: {
        items: [
          { value: "1,240", label: "editions sent" },
          { value: "3h", label: "saved per lead, per week" },
          { value: "0", label: "status meetings kept" },
        ],
      },
    },
    {
      id: "reviews",
      type: "testimonials",
      layout: "spotlight",
      label: "Early screenings",
      props: {
        title: "What the first teams said",
        items: [
          {
            quote: "Friday used to be the day I wrote. Now it's the day I read.",
            name: "Mira Holt",
            role: "Lead, a payments team of 12",
          },
          {
            quote: "The edition caught a slipped date before our standup did.",
            name: "Jonas Wren",
            role: "Engineering manager",
          },
          {
            quote: "It reads like someone who was in every meeting, and kind about it.",
            name: "Ada Sorel",
            role: "Head of product",
          },
        ],
      },
    },
    {
      id: "credits",
      type: "cta",
      layout: "cover",
      label: "Credits",
      props: {
        title: "Ember 4. In inboxes 8 December.",
        description: "Free for teams of five. Every seat booked now keeps its price.",
        primaryLabel: "Save a seat",
        primaryHref: "#",
      },
    },
  ],
};

/** Halden & Co's month-end, walked through: the Tour structure, drawn illustrated. */
export const tourExamplePlan: LandingPlan = {
  version: 1,
  product: "Halden & Co",
  world: {
    place:
      "a studio's month-end on paper: receipts in a tray, the ledger open, the report waiting for a signature",
    vibe: "tidy, warm, a little hand-drawn",
    vocabulary: ["tray", "ledger", "close", "signature"],
    object: "the receipt tray emptying into the ledger",
    form: "a month-end walkthrough: tray, ledger, signature",
  },
  structure: "tour",
  preset: { world: "paper", purpose: "app", rendering: "cartoon" },
  style: {
    ctaHover: "sweep",
    theme: "light",
    brandSeed: "#2f4a3a",
    accentSeed: "#b23a2e",
    neutralSeed: "#f4efe6",
    border: "playful",
    fonts: { heading: "var(--font-heading)" },
  },
  motion: {
    stage: {
      effect: "Topography",
      props: { grid: true, density: 1.4 },
      side: "right",
      fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.85, grain: 0.55 } },
    },
    proof: "marquee",
    show: "pinned",
    accents: ["reveal", "count"],
  },
  sections: [
    {
      id: "start",
      type: "hero",
      layout: "split",
      artwork: "tray",
      props: {
        eyebrow: "Month-end for small studios",
        title: "Empty the tray. Sign the month.",
        description:
          "Halden & Co matches every receipt, closes the ledger and sets the month's report on one page. You read it and sign.",
        primaryLabel: "Take the tour",
        primaryHref: "#month",
      },
    },
    {
      id: "trusted",
      type: "logos",
      layout: "row",
      props: {
        items: [
          { name: "Fjell" },
          { name: "Ember" },
          { name: "Northlight" },
          { name: "Studio Vale" },
          { name: "Copper & Pine" },
          { name: "Atlas Print" },
        ],
      },
    },
    {
      id: "month",
      type: "features",
      layout: "list",
      artwork: "ledger",
      props: {
        eyebrow: "One month, four steps",
        title: "How a month closes",
        items: [
          {
            icon: "upload",
            title: "Drop the receipts in the tray",
            description: "Photos, PDFs, forwarded mail. Each is read the moment it lands.",
          },
          {
            icon: "check",
            title: "Every line finds its match",
            description: "Bank lines meet their receipts; the few without one wait for you.",
          },
          {
            icon: "document",
            title: "The ledger closes itself",
            description: "VAT set aside, categories checked, the month locked.",
          },
          {
            icon: "edit",
            title: "You sign one page",
            description: "The report reads like a letter from your bookkeeper, because it is one.",
          },
        ],
      },
    },
    {
      id: "figures",
      type: "stats",
      layout: "row",
      props: {
        items: [
          { value: "41", label: "minutes to close a month" },
          { value: "98.6%", label: "receipts matched on their own" },
          { value: "212", label: "studios signed last month" },
        ],
      },
    },
    {
      id: "close",
      type: "cta",
      layout: "banner",
      props: {
        title: "Close this month before Friday",
        primaryLabel: "Start with this month",
        primaryHref: "#",
      },
    },
  ],
};

/** The worked plans, by structure. */
export const landingExamplePlans = {
  scene: sceneExamplePlan,
  editorial: editorialExamplePlan,
  document: documentExamplePlan,
  cinema: cinemaExamplePlan,
  tour: tourExamplePlan,
} as const;

/**
 * Three plans whose pages were built by hand from core after the plan, the
 * way a finished landing is made: most sections `custom`, each `note` saying
 * how it is drawn from the world. Read them for the move from a brief to a
 * page that could only be this product's.
 */
export const landingFreeExamplePlans: Record<"crux" | "corso" | "lumo", LandingPlan> = {
  crux: {
    version: 1,
    product: "Crux",
    world: {
      place:
        "the bouldering hall on a Thursday night: chalk in the air, a new set on the overhang, a crowd cheering a send",
      vibe: "loud, electric, chalk-dusted",
      vocabulary: ["problem", "send", "grade", "the set"],
      object: "tonight's problem drawn hold by hold on the wall, the moves numbered to the top",
      form: "a topo of the hall: the wall, a ladder of grades, the hall in section, passes as tags",
    },
    structure: "scene",
    style: {
      ctaHover: "glow",
      theme: "dark",
      brandSeed: "#9dff3a",
      accentSeed: "#ff4fd8",
      neutralSeed: "#1d2a22",
      pageBackground: "#1c2620",
      surfaceBackground: "#233029",
      fonts: { heading: "var(--font-heading)" },
    },
    motion: {
      moment: {
        effect: "Relief",
        line: "Train inside. Send outside.",
        fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.8 } },
      },
      accents: ["reveal", "count"],
    },
    sections: [
      {
        id: "wall",
        type: "custom",
        name: "wall",
        note: "Full bleed: a grid of bolt holes, panel seams, faded holds of other problems, tonight's in neon with numbered moves rising in; the headline set huge in condensed caps beside it.",
      },
      {
        id: "grades",
        type: "custom",
        name: "grade-ladder",
        note: "240 problems counted up in the headline, then V0 to V10 as columns of holds, one hold per problem, in each grade's tape colour.",
      },
      {
        id: "walls",
        type: "custom",
        name: "hall-section",
        note: "The hall as one neon cross-section (slab, vertical, overhang, cave, lead wall with its rope), each wall's angle and height under it.",
      },
      {
        id: "passes",
        type: "custom",
        name: "pass-tags",
        note: "Passes as tags hanging from a rail, a coloured band and a punched hole on each, tilted until hovered.",
      },
      {
        id: "first-visit",
        type: "custom",
        name: "three-moves",
        note: "First visit in three moves, the numbers outlined in the brand colour.",
      },
      {
        id: "close",
        type: "cta",
        layout: "banner",
        props: { title: "See you on the wall tonight." },
      },
    ],
  },
  corso: {
    version: 1,
    product: "Corso",
    world: {
      place:
        "the kerb outside arrivals at 07:40: the car already in its bay, the keys on your phone",
      vibe: "quiet, exact, unhurried",
      vocabulary: ["bay", "keys", "the drive", "return"],
      object: "bay 14 seen from above, the car parking itself into it",
      form: "the kerb outside arrivals: a road with four markers, two receipts, a departures board",
    },
    structure: "tour",
    style: {
      ctaHover: "shine",
      theme: "light",
      brandSeed: "#1f2a44",
      accentSeed: "#a8875a",
      neutralSeed: "#f5f4f1",
      border: "conservative",
      fonts: { heading: "var(--font-heading)" },
    },
    motion: { accents: ["reveal", "count"] },
    sections: [
      {
        id: "arrive",
        type: "custom",
        name: "bay",
        note: "Thin, large headline on the left; on the right the bay from above, painted lines and the number on the asphalt, the car sliding in, a ring pinging from the roof.",
      },
      {
        id: "trip",
        type: "custom",
        name: "road",
        note: "One hairline road across the page with four markers: the minute, what happened, where.",
      },
      {
        id: "counter",
        type: "custom",
        name: "receipts",
        note: "Two receipts side by side: the counter's long one of extras, Corso's with one line.",
      },
      {
        id: "fleet",
        type: "custom",
        name: "fleet",
        note: "Three cars in profile, plate and spec above each, in a ruled grid.",
      },
      {
        id: "prices",
        type: "pricing",
        layout: "list",
        props: { title: "One price, everything in it" },
      },
      {
        id: "airports",
        type: "custom",
        name: "departures",
        note: "A dark close: the last line large, the fourteen airports as a departures board with cars ready.",
      },
    ],
  },
  lumo: {
    version: 1,
    product: "Lumo",
    world: {
      place:
        "a desk at 9 pm: phone on a pile of books, a streak about to tick over, a friend texting 'quiz me?'",
      vibe: "bright, cheeky, low-pressure",
      vocabulary: ["streak", "deck", "study buddy", "level up"],
      object: "the desk covered in stickers: the mascot, the streak, a flashcard, an A+ stamp",
      form: "a student's desk on graph paper: stickers, highlighter strokes, marker drawings, sticky notes",
    },
    structure: "scene",
    style: {
      ctaHover: "pixel",
      theme: "light",
      brandSeed: "#5b4cf5",
      accentSeed: "#b6f23a",
      neutralSeed: "#f6f6fb",
      border: "playful",
      fonts: { heading: "var(--font-heading)" },
    },
    motion: { accents: ["reveal", "count", "tilt"] },
    sections: [
      {
        id: "desk",
        type: "custom",
        name: "sticker-desk",
        note: "Graph paper; the headline with highlighter strokes on two words; stickers with a white die-cut edge drifting round it.",
      },
      {
        id: "how",
        type: "custom",
        name: "forgetting-curve",
        note: "The forgetting curve drawn in marker, jumping back up at each review, the curve without reviews dotted below.",
      },
      {
        id: "decks",
        type: "custom",
        name: "notes-to-decks",
        note: "A brand-colour band: a lined notebook page turning into a fanned deck of cards.",
      },
      {
        id: "race",
        type: "custom",
        name: "podium",
        note: "Three mascots on a podium with tonight's scores, the winner crowned.",
      },
      {
        id: "voices",
        type: "custom",
        name: "sticky-notes",
        note: "Quotes as sticky notes, tilted.",
      },
      { id: "price", type: "pricing", layout: "cards", props: { title: "Free to start" } },
      {
        id: "start",
        type: "cta",
        layout: "banner",
        props: { title: "Your streak starts tonight." },
      },
    ],
  },
};
