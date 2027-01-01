/**
 * ✏️  ALL SITE CONTENT LIVES HERE.
 * Edit this file to change what the portfolio says — every section, the SEO
 * metadata and the structured data read from it.
 * Wrap text in **double asterisks** to highlight it (used for metrics).
 */

export const site = {
  name: "Shreyansh Singh",
  shortName: "Shreyansh",
  givenName: "Shreyansh",
  familyName: "Singh",
  // other names people may search you by (used in structured data)
  alternateNames: ["Shreyansh", "Shreyansh Sensei"],
  role: "Software Engineer · Backend & AI",
  // the deploy workflow sets NEXT_PUBLIC_SITE_URL; this fallback is the current GitHub Pages address
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://shreyansh-sen.github.io/shreyansh-singh",
  // Google Search Console "HTML tag" code (public by design: it is printed in the page)
  googleVerification: "5sAsuipefIjJolRokGLDqVTETNQQgR9xZy4OeMgj3lA",
  locale: "en_IN",
  location: "Bangalore, India",
  company: "AppsForBharat",
  description:
    "Shreyansh Singh is a backend and AI software engineer at AppsForBharat in Bangalore, building recommendation engines, OpenSearch retrieval and agentic AI systems with Go, PostgreSQL, AWS and LangGraph. CS graduate of MANIT Bhopal.",
  keywords: [
    "Shreyansh Singh",
    "Shreyansh Singh software engineer",
    "Shreyansh Singh portfolio",
    "Shreyansh Singh Bangalore",
    "Shreyansh Singh backend engineer",
    "Shreyansh Singh MANIT Bhopal",
    "Shreyansh Singh AppsForBharat",
    "backend engineer Bangalore",
    "AI engineer India",
    "Go developer",
    "LangGraph agentic AI",
    "recommendation systems engineer",
    "OpenSearch",
    "portfolio",
  ],
  typed: [
    "Software engineer: backend + AI.",
    "I build recommendation & search systems.",
    "I design agentic AI with LangGraph.",
    "Currently shipping Go @ AppsForBharat.",
  ],
};

export const about = {
  headline: "I build the backend and AI systems that decide what people discover, hear and get reminded about in AppsForBharat's devotional apps.",
  paragraphs: [
    "I'm Shreyansh Singh, a Software Development Engineer at AppsForBharat in Bangalore. I work across recommendation engines, OpenSearch-based retrieval, payment and booking flows, and agentic AI, mostly in Go, PostgreSQL and AWS.",
    "I studied Computer Science and Engineering at MANIT Bhopal (2022–2026). Outside work I build AI side projects, solve problems on LeetCode, Codeforces and CodeChef, and write about statistics and probability on my blog.",
  ],
  stats: [
    { value: 29.2, suffix: "%", label: "trial → subscription conversion from my search system" },
    { value: 20, suffix: "%", label: "engagement lift from the recommendation tab" },
    { value: 4, suffix: "", label: "AI projects built and open-sourced" },
    { value: 8.27, suffix: "", label: "CGPA, CSE at MANIT Bhopal" },
  ],
  skillGroups: [
    { label: "Languages", items: ["Go", "C++", "Python", "JavaScript", "C#", "SQL"] },
    { label: "Backend", items: ["Node.js", "Express.js", "ASP.NET Core", "REST APIs", "Microservices"] },
    { label: "AI / ML", items: ["LangGraph", "LangChain", "Agentic AI", "Gen AI", "LLM APIs", "Recommendation Systems", "Google Vision AI", "ElevenLabs"] },
    { label: "Data & Search", items: ["PostgreSQL", "MongoDB", "MS SQL Server", "OpenSearch", "DBT"] },
    { label: "Cloud & DevOps", items: ["AWS", "Docker", "Git", "Swagger", "MoEngage"] },
    { label: "System Design", items: ["Event-Driven Architecture", "API Design", "Distributed Systems", "Caching"] },
  ],
};

/** Flat skills list for SEO structured data. */
export const allSkills = about.skillGroups.flatMap((g) => g.items);

export type Job = {
  role: string;
  company: string;
  start: string; // ISO-ish date used in structured data, e.g. "2026-01"
  end?: string;
  period: string;
  location: string;
  points: string[];
  tech: string[];
};

export const experience: Job[] = [
  {
    role: "Software Development Engineer",
    company: "AppsForBharat",
    start: "2026-01",
    period: "Jan 2026 — Present",
    location: "Bangalore",
    points: [
      "Designed and deployed an **OpenSearch-based retrieval system** for content discovery: **29.2%** trial-to-subscription conversion, **+10%** activation, **+5%** retention.",
      "Built a personalized **recommendation tab** with a streak system and a multi-track delivery layer: **+20%** engagement, **+7%** sharing, **+2%** conversion.",
      "Revamped the **recommendation engine** to re-rank mantras and bhajans every session, blending each user's listening history with similar-user patterns.",
      "Built **Chadava** (temple offerings): a custom webhook in a cross-team payment microservice for real-time booking status, a polling API for pre/post-booking states, and video & certificate proof over WhatsApp via MoEngage.",
      "Built the **Pitradosha calculator** in the AI Guruji microservice, turning astrological results into personalized content with Gen AI, orchestrated as an agentic LangGraph workflow.",
      "Engineered a **behavior-driven push notification system** from query-level signals, plus personalized ElevenLabs voice notes with DB-level caching to cut redundant TTS cost.",
      "Removed a service's standalone database by migrating it into the shared microservice store: one source of truth, less cross-service sync.",
      "Developed the **Daily Ritual** feature for the Kundli Guide app, and building **DBT models** to track order traffic for observability.",
    ],
    tech: ["Go", "PostgreSQL", "AWS", "OpenSearch", "REST APIs", "MoEngage", "ElevenLabs", "LangGraph", "DBT"],
  },
];

export const education = {
  degree: "B.Tech, Computer Science and Engineering",
  school: "Maulana Azad National Institute of Technology (MANIT), Bhopal",
  shortSchool: "MANIT Bhopal",
  start: "2022",
  end: "2026",
  period: "2022 — 2026",
  location: "Bhopal",
  points: ["CGPA **8.27**", "Competitive programming on LeetCode, Codeforces and CodeChef"],
};

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  details: string;
  features: string[];
  tech: string[];
  color: string; // accent used for the card's moon
  github?: string;
  live?: string;
  video?: string; // demo video link
};

export const projects: Project[] = [
  {
    slug: "ai-guruji",
    name: "AIGuruji",
    tagline: "Agentic LLM system",
    description: "An agentic LLM assistant with a multi-node execution graph that routes queries, calls tools and retrieves context from a CMS.",
    details:
      "Built with LangGraph and LangChain on top of LLM APIs and MongoDB. A multi-node execution graph decides, per query, which path to take, which tools to call and what CMS-backed context to retrieve before answering.",
    features: ["Dynamic query routing across graph nodes", "Tool-calling", "Context-aware, CMS-backed retrieval"],
    tech: ["LangGraph", "LangChain", "LLM APIs", "MongoDB"],
    color: "#ffb347",
    github: "https://github.com/Shreyansh-sen/ai-guruji",
  },
  {
    slug: "quakeroute",
    name: "QuakeRoute",
    tagline: "Disaster resource allocation",
    description: "A disaster-response platform that maps a crisis zone to nearby resources and computes optimized allocations and routes in real time.",
    details:
      "A team project. A disaster is pinned on a live map, the affected region becomes a graph built from OpenStreetMap data, and a multi-step optimization pipeline scores severity, filters feasible resource centers, allocates supplies and computes routes, then re-optimizes as conditions change. The optimizer sits behind a pluggable interface designed to accept a quantum (QAOA) solver.",
    features: [
      "Crisis-zone graph built from OpenStreetMap (Overpass) with OSRM routing",
      "Severity scoring, resource allocation and route optimization pipeline with re-optimization",
      "PostGIS geospatial storage and a React + Leaflet admin dashboard",
      "Quantum-ready optimizer interface (QAOA)",
    ],
    tech: ["Python", "FastAPI", "PostgreSQL + PostGIS", "NetworkX", "React", "Leaflet"],
    color: "#ff5e8a",
    github: "https://github.com/Shreyansh-sen/QuakeRoute",
  },
  {
    slug: "ai-video-detector",
    name: "AI Video Authenticity Detector",
    tagline: "Spotting AI-generated video",
    description: "A signal-processing pipeline that detects AI-generated videos from noise residuals and temporal correlation.",
    details:
      "Instead of a black-box model, this pipeline looks at the physics of the footage: it extracts noise residuals with Gaussian filtering, measures how they correlate across frames, and aggregates statistical features into an authenticity score.",
    features: ["Noise-residual analysis", "Temporal-correlation analysis across frames", "Statistical feature aggregation for authenticity scoring"],
    tech: ["Python", "OpenCV", "NumPy"],
    color: "#ff6b4a",
    github: "https://github.com/pikachusensei/aplify_ai_video_detector",
  },
  {
    slug: "splitwise-backend",
    name: "Splitwise Backend",
    tagline: "Group expense splitting in Go",
    description: "A Go backend for splitting group expenses: groups, members, expenses, balances and settlements.",
    details:
      "A layered Go service (handlers, services, repositories) on PostgreSQL that tracks shared expenses and who owes whom, with a settlement flow to clear balances. Every request is measured with Prometheus, and each push to main builds a Docker image and ships it to AWS ECR through GitHub Actions.",
    features: [
      "Groups, members, expenses, balances and settlements",
      "Prometheus request counters and latency histograms",
      "CI/CD: GitHub Actions builds and pushes Docker images to AWS ECR",
    ],
    tech: ["Go", "chi", "PostgreSQL", "Prometheus", "Docker", "AWS ECR", "GitHub Actions"],
    color: "#9b7bff",
    github: "https://github.com/pikachusensei/new-split-wise-backedn",
  },
  {
    slug: "prime-ocr",
    name: "Prime-OCR",
    tagline: "OCR for messy handwriting",
    description: "An AI data-extraction pipeline that reads noisy, handwritten inputs and pulls out structured entities.",
    details:
      "Uses Google Cloud Vision AI for OCR on noisy and handwritten images, then chrono-node NLP to extract dates and entities, normalize timezones, and apply guardrails so bad reads don't become bad data.",
    features: ["OCR on noisy and handwritten inputs", "Entity extraction with chrono-node NLP", "Timezone normalization and guardrails"],
    tech: ["Node.js", "Express", "Google Cloud Vision AI", "chrono-node"],
    color: "#5b8cff",
    github: "https://github.com/pikachusensei/PRIME-OCR",
  },
  {
    slug: "queuectl",
    name: "QueueCTL",
    tagline: "Background job queue CLI",
    description: "A lightweight background job queue with multiple workers, retries, a dead-letter queue and a web dashboard.",
    details:
      "A production-minded job queue in Python. Jobs persist in SQLite, multiple worker processes pick them up with DB-level locking, and failures retry with exponential backoff before landing in a dead-letter queue. Comes with a Typer CLI and a FastAPI dashboard.",
    features: [
      "Multiple workers with DB-level locking",
      "Retries with exponential backoff and a dead-letter queue",
      "Scheduled jobs, priorities, timeouts, output logging and metrics",
      "FastAPI web dashboard",
    ],
    tech: ["Python", "SQLite", "Typer", "FastAPI", "multiprocessing"],
    color: "#2ec4d6",
    github: "https://github.com/pikachusensei/CLI_app",
    video: "https://drive.google.com/file/d/1i0rPIk8873nQvkQTw1mLWF_l0db6yrrg/view?usp=sharing",
  },
  {
    slug: "baymax",
    name: "Baymax",
    tagline: "Voice-controlled health assistant",
    description: "A voice-activated health assistant with real-time speech, a custom wake word and an emotion-aware conversational model.",
    details:
      "Listens for a custom wake word, transcribes speech in real time, and replies through a fine-tuned, emotion-aware conversational model with spoken output. Built with Transformers, SpeechRecognition, gTTS and the OpenAI API.",
    features: ["Real-time speech interaction", "Custom wake-word detection", "Fine-tuned, emotion-aware conversational model"],
    tech: ["Python", "Transformers", "SpeechRecognition", "gTTS", "OpenAI API"],
    color: "#3ccf9a",
    github: "https://github.com/pikachusensei/Baymax",
  },
];

export const blog = {
  host: "sensei-shreyansh.hashnode.dev",
  name: "Shreyansh Sensei",
};

// fun facts carried across the sky by shooting stars
export const facts = [
  "I ship Go + AI systems at AppsForBharat",
  "My OpenSearch retrieval system drove 29.2% trial → subscription conversion",
  "I build agentic AI workflows with LangGraph",
  "CSE @ MANIT Bhopal, class of 2026 🎓",
  "Competitive programmer: LeetCode · Codeforces · CodeChef",
  "I built a detector that spots AI-generated videos",
  "I built a disaster-response routing engine on PostGIS",
  "I write about statistics & probability on Hashnode",
];

export const contact = {
  email: "sshreyansh962@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/pikachusensei" },
    { label: "GitHub (Org)", href: "https://github.com/Shreyansh-sen" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shreyansh-singh-279003257" },
    { label: "LeetCode", href: "https://leetcode.com/u/SHREYANSH_ss/" },
    { label: "Codeforces", href: "https://codeforces.com/profile/sshreyansh962" },
    { label: "CodeChef", href: "https://www.codechef.com/users/shreyansh83" },
    { label: "Hashnode", href: "https://sensei-shreyansh.hashnode.dev" },
  ],
  resume: "", // e.g. "/resume.pdf": put a copy (without your phone number) in /public
};

/** Sections in scroll order. The 3D camera flies to each one's planet. */
export const sections = [
  { id: "hero", label: "launch", color: "#ffffff" },
  { id: "about", label: "about", color: "#ffb347" },
  { id: "experience", label: "experience", color: "#ff6b4a" },
  { id: "projects", label: "projects", color: "#f2c46d" },
  { id: "blog", label: "blog", color: "#5b8cff" },
  { id: "contact", label: "contact", color: "#3ccf9a" },
] as const;
