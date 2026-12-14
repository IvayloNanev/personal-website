// Site content. Edit this file to change what the reels display.
// Project descriptions are based on each project's own README or source code.

export type ReelKey = "opening" | "builder" | "bring" | "work" | "process" | "capabilities" | "contact";

export const reels: { key: ReelKey; number: string; label: string }[] = [
  { key: "opening", number: "01", label: "About" },
  { key: "process", number: "02", label: "My Process" },
  { key: "bring", number: "03", label: "What I Bring" },
  { key: "builder", number: "04", label: "The Builder" },
  { key: "capabilities", number: "05", label: "Capabilities" },
  { key: "work", number: "06", label: "Selected Work" },
  { key: "contact", number: "07", label: "Contact" },
];

export type Project = {
  title: string;
  category: string;
  description: string;
  technologies: string;
  /** What Ivaylo did on the project. Only facts stated in the project's repository. */
  contribution?: string;
  /** Credit line, e.g. "Built with Mosiah James". */
  collaborators?: string;
  liveUrl?: string;
  codeUrl?: string;
  image?: { src: string; alt: string; width: number; height: number };
};

export const projects: Project[] = [
  {
    title: "SyncFlow",
    category: "AI Product • Full-Stack",
    description:
      "Helps sync licensing coordinators turn client emails into cases: it extracts licensing details, flags missing or conflicting information, and drafts follow-ups. Drafts are never sent automatically; a person reviews every one.",
    technologies: "Next.js • React • TypeScript • Supabase • Claude API • Vercel Workflow • Resend",
    collaborators: "Built with Mosiah James",
    liveUrl: "https://syncflow-one.vercel.app",
    codeUrl: "https://github.com/IvayloNanev/syncflow",
  },
  {
    title: "Pulse Studio",
    category: "Full-Stack • Data",
    description:
      "One Next.js app for a membership studio, built as four connected products: member booking, staff scheduling and attendance, member support, and staff-reviewed re-engagement. Backed by Supabase and a reproducible synthetic dataset.",
    technologies: "Next.js • React • TypeScript • Tailwind CSS • Supabase • Playwright",
    contribution: "Co-developed the schema, business rules and synthetic dataset",
    collaborators: "Team project",
    liveUrl: "https://pulse-studio-nyc.vercel.app",
    codeUrl: "https://github.com/IvayloNanev/Pulse-Studio",
  },
  {
    title: "Six Days",
    category: "Data Visualization",
    description:
      "Visualizes NYC restaurant closures and recorded reopenings from the city's restaurant inspection data on NYC Open Data: reopening rate, median days to reopen, and the violation codes most often present at closure.",
    technologies: "Next.js • React • TypeScript • NYC Open Data",
    codeUrl: "https://github.com/IvayloNanev/closure-to-reopening-navigator",
  },
  {
    title: "Sales Report Assistant",
    category: "Data Tool • Front-End",
    description:
      "Combines weekly CSV files from several stores, flags missing values, invalid quantities and duplicate orders, and produces a printable weekly report. Uploaded data stays in the browser.",
    technologies: "React • Next.js • JavaScript • Python • pandas",
    codeUrl: "https://github.com/IvayloNanev/sales-coordinator-project",
  },
  {
    title: "Vintage Unit Converter",
    category: "Front-End Development",
    description:
      "A vintage dashboard-styled converter for distance, temperature and weight, with a unit swap button and the conversion rate shown below the result.",
    technologies: "HTML • CSS • JavaScript",
    codeUrl: "https://github.com/IvayloNanev/vintage-unit-converter",
    image: {
      src: "/projects/vintage-converter.webp",
      alt: "Vintage-style unit converter shown on a laptop, tablet and phone",
      width: 1000,
      height: 625,
    },
  },
];

export const builder: [string, string][] = [
  ["AI", "In SyncFlow, Claude reads client emails and drafts replies, but a coordinator reviews every draft and nothing is sent automatically. The model suggests; a person decides."],
  ["Design", "I design what I build: clear forms, readable reports and layouts that hold up on small screens. The unit converter and this site are studies in visual style; the Sales Report Assistant is a study in plain, printable output."],
  ["Product", "I start from the person doing the work (a licensing coordinator, a studio manager, a restaurant owner) and scope a first version they can use, with its limits written down."],
];

export const bring: [string, string][] = [
  ["Product Thinking", "Turn a loose request into a scoped first version, and state plainly what it will not do yet."],
  ["Practical AI", "Use language models where they save real effort, such as reading emails or drafting replies, and keep a person in charge of the result."],
  ["Human-Centered Design", "Design around the person using the tool: what they need to see first, what can wait, and what needs their confirmation."],
  ["Working Software", "Ship code with tests, linting and a README that someone else can follow."],
  ["Clear Communication", "Write down decisions, limits and setup steps so teammates do not have to guess."],
  ["Learning by Building", "Each project adds a tool, from Supabase and the Claude API to pandas and NYC Open Data, and the next one builds on it."],
];

export const processSteps: [string, string][] = [
  ["Discover", "Talk to the people doing the work and look at the real material: emails, CSV exports, public records."],
  ["Define", "State the problem in a sentence, choose the smallest useful scope and list what is out of scope."],
  ["Design", "Sketch the flow and key screens, then check them against real examples before building."],
  ["Build", "Build in small steps with typed code, tests and an early working deploy."],
  ["Refine", "Fix what testing turns up, document the limits and keep iterating."],
];

export const capabilities: [string, string][] = [
  ["AI & Product Strategy", "Claude API • OpenAI • Prompt Engineering • AI Workflows • Product Strategy"],
  ["Front-End Development", "HTML • CSS • JavaScript • TypeScript • React • Next.js • Tailwind CSS"],
  ["Design & Experience", "Figma • UX Research • UI Design • Prototyping • Motion Design"],
  ["Data & Workflow", "Supabase • Python • pandas • Git • GitHub • VS Code • Codex • Agile • Documentation"],
];

export const contact = {
  email: "ivaylonanev@pursuit.org",
  linkedin: "https://www.linkedin.com/in/dr-ethan-nanev-67620688/",
  github: "https://github.com/IvayloNanev",
  siteSource: "https://github.com/IvayloNanev/personal-website",
};
