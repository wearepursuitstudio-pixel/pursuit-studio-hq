export type ProcessSubtask = {
  id: string;
  title: string;
  completed: boolean;
};

export type ProcessTask = {
  id: string;
  title: string;
  completed: boolean;
  /** Index into TEAM_ROLES, or null when unassigned. */
  assignee: number | null;
  subtasks: ProcessSubtask[];
};

export type ProcessDeliverable = {
  id: string;
  title: string;
  tasks: ProcessTask[];
};

export type ProcessPhase = {
  id: string;
  name: string;
  length: string;
  items: ProcessDeliverable[];
};

export type TeamRole = {
  initials: string;
  label: string;
  tone: string;
};

export const TEAM_ROLES: (TeamRole | null)[] = [
  null,
  { initials: "CD", label: "Creative Director", tone: "bg-zinc-200 text-zinc-900" },
  { initials: "BD", label: "Brand Designer", tone: "bg-amber-200 text-amber-950" },
  { initials: "ST", label: "Brand Strategist", tone: "bg-sky-200 text-sky-950" },
  { initials: "PM", label: "Project Manager", tone: "bg-emerald-200 text-emerald-950" },
];

export const LENGTH_PRESETS = ["1 week", "1–2 weeks", "3–5 weeks", "4 weeks"];

export const SUBTASK_SUGGESTIONS = [
  "Review with creative lead",
  "Prepare client presentation slide",
  "Final quality check",
];

type SeedTask = string | { title: string; subtasks: string[] };
type SeedItem = { title: string; tasks: SeedTask[] };
type SeedPhase = { name: string; length: string; items: SeedItem[] };

/** Brand Identity Process template: Phase › Deliverable › Task › Subtask. */
const BRAND_IDENTITY: SeedPhase[] = [
  {
    name: "Kickoff",
    length: "1 week",
    items: [
      {
        title: "Signed contract",
        tasks: [
          "Send proposal and contract",
          "Collect signature",
          "Send deposit invoice",
        ],
      },
      {
        title: "Project brief",
        tasks: [
          "Send onboarding questionnaire",
          {
            title: "Run kickoff call",
            subtasks: [
              "Confirm goals, scope and success metrics",
              "Agree decision-makers and feedback process",
              "Confirm timeline and review rounds",
            ],
          },
          "Write and share the project brief",
        ],
      },
      {
        title: "Project schedule",
        tasks: [
          "Book the dates (kickoff, reviews, handover)",
          "Build the schedule",
        ],
      },
      {
        title: "Admin",
        tasks: [
          {
            title: "Set up the project",
            subtasks: [
              "Open the shared folder",
              "Create the project board and tasks",
            ],
          },
          "Request existing assets (logo, guidelines, decks)",
        ],
      },
    ],
  },
  {
    name: "Discovery",
    length: "1–2 weeks",
    items: [
      {
        title: "Stakeholder interview notes",
        tasks: [
          "Schedule interviews",
          {
            title: "Run interviews",
            subtasks: [
              "Founders and leadership",
              "Team members",
              "Customers (2–5 calls)",
            ],
          },
          "Write up notes",
        ],
      },
      {
        title: "Competitor audit",
        tasks: [
          "List 8–10 direct and adjacent competitors",
          "Map visual and verbal positioning",
          "Identify gaps and clichés to avoid",
        ],
      },
      {
        title: "Current brand audit",
        tasks: [
          "Review all touchpoints (web, social, print, product)",
          "Note what to keep, fix or drop",
        ],
      },
      {
        title: "Audience research",
        tasks: [
          "Define key audience segments",
          "Capture needs, motivations and tone preferences",
        ],
      },
      {
        title: "Discovery summary",
        tasks: ["Summarise findings", "Share with client"],
      },
    ],
  },
  {
    name: "Strategy",
    length: "1–2 weeks",
    items: [
      {
        title: "Brand strategy document",
        tasks: [
          "Define purpose, vision and mission",
          "Define values",
          "Write positioning statement",
          "Build audience personas",
          "Pick personality traits and archetype",
        ],
      },
      {
        title: "Messaging framework",
        tasks: [
          "Set tone of voice principles",
          "Write tagline options",
          "Write brand story and boilerplate",
          "Write key messages per audience",
        ],
      },
      {
        title: "Moodboards",
        tasks: [
          "Define 2–3 creative territories",
          "Collect references per territory",
          "Build moodboards",
        ],
      },
      {
        title: "Strategy sign-off",
        tasks: [
          "Present strategy and moodboards",
          "Collect feedback",
          "Get written sign-off on one direction",
        ],
      },
    ],
  },
  {
    name: "Identity",
    length: "3–5 weeks",
    items: [
      {
        title: "Concept routes",
        tasks: [
          "Sketch and ideate (min. 3 routes)",
          "Develop 2–3 routes digitally",
          "Test at small sizes and in black and white",
          {
            title: "Present concepts (Round 1)",
            subtasks: [
              "Present rationale tied to strategy",
              "Collect consolidated feedback",
              "Client selects one route",
            ],
          },
        ],
      },
      {
        title: "Logo suite",
        tasks: [
          "Refine primary logo (Round 2)",
          "Design secondary logo and icon",
          "Create lockups",
        ],
      },
      {
        title: "Colour palette",
        tasks: [
          "Build primary and secondary colours",
          "Check accessible pairings",
        ],
      },
      {
        title: "Typography system",
        tasks: [
          "Select typefaces",
          "Set type hierarchy",
          "Check font licences",
        ],
      },
      {
        title: "Graphic style",
        tasks: [
          "Define graphic elements, patterns and iconography",
          "Define imagery and photography direction",
        ],
      },
      {
        title: "Brand applications",
        tasks: [
          "Stationery and business cards",
          "Website and social templates",
          "Signage, packaging or merch (as scoped)",
        ],
      },
      {
        title: "Identity sign-off",
        tasks: [
          "Present refined identity (Round 3)",
          "Make final amends",
          "Get client approval",
        ],
      },
    ],
  },
  {
    name: "Handover",
    length: "1–2 weeks",
    items: [
      {
        title: "Brand guidelines",
        tasks: [
          "Write strategy summary",
          "Document logo usage, clear space and misuse",
          "Document colour, type and graphic rules",
          "Document voice and messaging",
          "Add application examples",
        ],
      },
      {
        title: "Final logo files",
        tasks: [
          "Export all formats (SVG, PDF, PNG, JPG)",
          "Export colour variations (full colour, mono, reversed)",
        ],
      },
      {
        title: "Asset library and templates",
        tasks: [
          "Package font files and licence details",
          "Build templates (social, deck, letterhead)",
          "Organise and upload to shared folder",
        ],
      },
      {
        title: "Admin",
        tasks: [
          "Run handover call",
          "Send final invoice",
          "Request testimonial and feedback",
          "Close project and archive files",
        ],
      },
    ],
  },
];

/** Fresh copy of the template with stable ids and no progress. */
export function createInitialPhases(): ProcessPhase[] {
  return BRAND_IDENTITY.map((phase, pi) => ({
    id: `phase-${pi + 1}`,
    name: phase.name,
    length: phase.length,
    items: phase.items.map((item, ii) => {
      const itemId = `p${pi + 1}-i${ii + 1}`;
      return {
        id: itemId,
        title: item.title,
        tasks: item.tasks.map((task, ti) => {
          const seed = typeof task === "string" ? { title: task, subtasks: [] } : task;
          const taskId = `${itemId}-t${ti + 1}`;
          return {
            id: taskId,
            title: seed.title,
            completed: false,
            assignee: null,
            subtasks: seed.subtasks.map((sub, si) => ({
              id: `${taskId}-s${si + 1}`,
              title: sub,
              completed: false,
            })),
          };
        }),
      };
    }),
  }));
}
