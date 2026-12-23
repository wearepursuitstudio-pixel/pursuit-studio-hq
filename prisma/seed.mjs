import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const INITIAL_PROCESS_DATA = [
  { id: "p-1", name: "Discovery", length: "1 week", items: [{ id: "i-1", title: "Audit & brief", tasks: [{ id: "t-1", title: "Stakeholder interviews", completed: true, subtasks: [] }] }] },
  { id: "p-2", name: "Strategy", length: "1–2 weeks", items: [{ id: "i-2", title: "Positioning", tasks: [{ id: "t-2", title: "Value proposition draft", completed: true, subtasks: [] }] }] },
  { id: "p-3", name: "Direction", length: "1–2 weeks", items: [{ id: "i-3", title: "Moodboards", tasks: [{ id: "t-3", title: "Visual routes A & B", completed: false, subtasks: [] }] }] },
  { id: "p-4", name: "Identity", length: "3–5 weeks", items: [
    { id: "i-4", title: "Wordmark & symbol", tasks: [
      { id: "t-4", title: "Primary lockup geometry", completed: false, subtasks: [{ title: "Optical kerning check", completed: false }] },
      { id: "t-5", title: "Favicon & app icon exports", completed: false, subtasks: [] }
    ] },
    { id: "i-5", title: "Brand Hub guidelines", tasks: [{ id: "t-6", title: "Color & type tokens", completed: false, subtasks: [] }] }
  ] },
  { id: "p-5", name: "Rollout", length: "1–2 weeks", items: [{ id: "i-6", title: "Launch kit", tasks: [{ id: "t-7", title: "Social templates", completed: false, subtasks: [] }] }] }
];

const WEB_PHASES = [
  { id: "wp-1", name: "Architecture", length: "1 week", items: [{ id: "wi-1", title: "Sitemap & wireframes", tasks: [{ id: "wt-1", title: "Define page hierarchy", completed: true, subtasks: [] }] }] },
  { id: "wp-2", name: "UI Design", length: "2 weeks", items: [{ id: "wi-2", title: "Responsive layouts", tasks: [{ id: "wt-2", title: "Desktop & mobile frames", completed: false, subtasks: [] }] }] },
  { id: "wp-3", name: "Build & QA", length: "2–3 weeks", items: [{ id: "wi-3", title: "Production build", tasks: [{ id: "wt-3", title: "Cross-browser & speed audit", completed: false, subtasks: [] }] }] }
];

const SPRINT_PHASES = [
  { id: "sp-1", name: "Scope", length: "2 days", items: [{ id: "si-1", title: "Sprint brief", tasks: [{ id: "st-1", title: "Prioritize backlog", completed: true, subtasks: [] }] }] },
  { id: "sp-2", name: "Execute", length: "7 days", items: [{ id: "si-2", title: "Deliverables", tasks: [{ id: "st-2", title: "Design & prototype", completed: false, subtasks: [] }] }] },
  { id: "sp-3", name: "Review", length: "1 day", items: [{ id: "si-3", title: "Sign-off", tasks: [{ id: "st-3", title: "Client handoff call", completed: false, subtasks: [] }] }] }
];

const clone = (v) => JSON.parse(JSON.stringify(v));

const BLOOM_COMPLETED_PHASES = clone(INITIAL_PROCESS_DATA).map((p) => ({
  ...p,
  items: p.items.map((it) => ({ ...it, tasks: it.tasks.map((t) => ({ ...t, completed: true })) })),
}));

const BRAND_HUB_DATA = {
  brandName: "BLOOM",
  brandBookLabel: "BRAND BOOK",
  versionLine: "Identity Guidelines · v2.4 · December 2026",
  updatedLabel: "Updated: September 2026",
  accent: "#B4F000",
  heroBg: "#05080F",
  welcome:
    "Welcome to the Bloom brand hub. Single source of truth for visual identity, voice, and downloadable assets.",
  purpose:
    "We give ambitious creative teams the clarity, speed, and momentum to launch category-defining brands without friction.",
  vision:
    "A creative ecosystem where strategy, visual systems, and live execution operate from one intelligent canvas.",
  gallery: [
    { tag: "OOH", text: "BUILT TO EXPAND.", theme: "dark" },
    { tag: "Social", text: "BLOOM 2026", theme: "accent" },
  ],
  typography: { sample: "Designed for momentum.", family: "display", size: 36 },
  photography: "Crisp directional daylight, natural skin tones, and generous negative space.",
  colors: [
    { name: "Acid Lime", hex: "#B4F000", role: "Primary Accent" },
    { name: "Midnight Navy", hex: "#05080F", role: "Hero Dark" },
    { name: "Slate Mist", hex: "#8E95A2", role: "Muted Text" },
    { name: "Pure White", hex: "#FFFFFF", role: "Canvas Base" },
    { name: "Graphite", hex: "#1E1E24", role: "Surface Dark" },
    { name: "Signal Teal", hex: "#2DD4BF", role: "Secondary" },
  ],
  objects: ["Starburst Mark", "Grid Module", "Orbit Ring", "Arrow Pulse"],
  resources: [
    { label: "Logo Pack (SVG/PNG)", action: "logo" },
    { label: "Brand Guidelines v2.4", action: "guidelines" },
  ],
};

const STUDIO_NAV = {
  home: true, calendar: true, tasks: true, finance: true,
  documents: true, library: true, artifacts: true, boards: true,
  canvas: true, brandhub: true, process: true,
};
const CLIENT_NAV = {
  overview: true, tasks: true, finance: true, documents: true,
  library: true, artifacts: true, boards: true, canvas: true,
  brandhub: true, clientsettings: true,
};

async function main() {
  // Clear the old sample data and reset the studio.
  await prisma.studio.deleteMany();

  const studio = await prisma.studio.create({
    data: {
      name: "Nonstop",
      color: "#B4F000",
      currency: "GBP",
      studioNav: STUDIO_NAV,
      clientNav: CLIENT_NAV,
      rolePerms: { everyClient: true, createClients: true, brandHub: "Edit", tasks: "Open" },
      users: {
        create: [
          {
            name: "Gum Third",
            email: "demo@pursuitstudio.com",
            passwordHash: bcrypt.hashSync("demo-password-123", 10),
            role: "OWNER",
          },
          {
            name: "Gum Third",
            email: "gumthird@gmail.com",
            passwordHash: bcrypt.hashSync("demo-password-123", 10),
            role: "OWNER",
          },
        ],
      },
    },
  });

  const studioId = studio.id;

  const clientSeeds = [
    { name: "Bloom", glyph: "B", color: "#B4F000", textColor: "#09090B", process: "Brand identity", fee: 3200, contact: "hello@bloom.studio", email: "hello@bloom.studio" },
    { name: "Viral Toolkit", glyph: "V", color: "#F4F4F5", textColor: "#0F766E", process: "Brand identity", fee: 0, contact: "team@viraltoolkit.co", email: "team@viraltoolkit.co" },
    { name: "GiveMe", glyph: "GM", color: "#EC4899", textColor: "#FFFFFF", process: "Brand identity", fee: 0 },
    { name: "Riverflow", glyph: "R", color: "#FACC15", textColor: "#09090B", process: "Product sprint", fee: 2200 },
    { name: "Whop", glyph: "W", color: "#F97316", textColor: "#FFFFFF", process: "Web development", fee: 2650 },
    { name: "Redline", glyph: "R", color: "#DC2626", textColor: "#FFFFFF", process: "Brand identity", fee: 0 },
    { name: "Stallion", glyph: "S", color: "#E4E4E7", textColor: "#18181B", process: "Brand identity", fee: 0 },
    { name: "Foundry Hub", glyph: "FH", color: "#F4F4F5", textColor: "#09090B", process: "Web development", fee: 0 },
  ];

  const clients = {};
  for (const c of clientSeeds) {
    const client = await prisma.client.create({
      data: {
        ...c,
        studioId,
        since: new Date("2026-12-23T00:00:00.000Z"),
        helperEnabled: true,
        language: "English",
        nav: CLIENT_NAV,
      },
    });
    clients[c.name] = client;
  }

  await prisma.brandHub.create({
    data: {
      title: "Bloom Brand Hub",
      slug: "bloom",
      status: "PUBLISHED",
      pendingChanges: 2,
      data: BRAND_HUB_DATA,
      clientId: clients.Bloom.id,
      studioId,
    },
  });

  const templates = [
    { name: "Brand identity", pricing: "£4,500 – £8,000", notes: "Standard 5-phase identity & Brand Hub rollout. Update annually for retainer tiers.", phases: INITIAL_PROCESS_DATA, isDefault: true, position: 0 },
    { name: "Web development", pricing: "£6,000 – £12,000", notes: "Wireframes, responsive UI, build, QA & launch checklist.", phases: WEB_PHASES, isDefault: false, position: 1 },
    { name: "Product sprint", pricing: "£3,200 / sprint", notes: "Rapid 2-week retainer sprint for existing studio clients.", phases: SPRINT_PHASES, isDefault: false, position: 2 },
  ];
  const createdTemplates = [];
  for (const t of templates) {
    createdTemplates.push(await prisma.processTemplate.create({ data: { ...t, studioId } }));
  }

  const projectSeeds = [
    { name: "Bloom Rebrand & Hub", client: "Bloom", templateIndex: 0, templateName: "Brand identity", status: "Active", timeline: "Dec 2026 – Feb 2027", team: ["Gum", "Maya"], assignedToMe: true, phases: INITIAL_PROCESS_DATA },
    { name: "Whop Creator Launch Site", client: "Whop", templateIndex: 1, templateName: "Web development", status: "In Review", timeline: "Jan – Mar 2027", team: ["Gum", "Leo"], assignedToMe: true, phases: WEB_PHASES },
    { name: "Riverflow Q1 Sprint", client: "Riverflow", templateIndex: 2, templateName: "Product sprint", status: "On Hold", timeline: "Feb 2027", team: ["Maya"], assignedToMe: false, phases: SPRINT_PHASES },
    { name: "Viral Toolkit Identity", client: "Viral Toolkit", templateIndex: 0, templateName: "Brand identity", status: "Completed", timeline: "Oct – Nov 2026", team: ["Gum", "Maya", "Leo"], assignedToMe: true, phases: BLOOM_COMPLETED_PHASES },
  ];
  for (const p of projectSeeds) {
    await prisma.project.create({
      data: {
        name: p.name,
        clientId: clients[p.client].id,
        studioId,
        templateId: createdTemplates[p.templateIndex]?.id ?? null,
        templateName: p.templateName,
        status: p.status,
        timeline: p.timeline,
        team: p.team,
        assignedToMe: p.assignedToMe,
        phases: p.phases,
      },
    });
  }

  const kanbanSeeds = [
    { title: "Write Bloom's launch copy", status: "todo", client: "Bloom", due: "Today", dueUrgent: true, mine: true, created: "14 Dec" },
    { title: "Send the discovery details", status: "todo", client: "Viral Toolkit", due: "Tomorrow", dueUrgent: true, mine: true, created: "14 Dec" },
    { title: "Refine the wordmark spacing", status: "todo", client: "Bloom", due: "Wed", dueUrgent: false, mine: true, created: "14 Dec" },
    { title: "Export the illustration library", status: "todo", client: "Whop", due: "Wed", dueUrgent: false, mine: false, created: "14 Dec" },
    { title: "Present the first direction", status: "todo", client: "Bloom", due: "Thu", dueUrgent: false, mine: true, created: "14 Dec" },
    { title: "Send the pitch deck template to the team", status: "doing", client: "Bloom", due: "Today", dueUrgent: true, mine: true, created: "14 Dec" },
    { title: "Sign off the landing page files", status: "doing", client: "Whop", due: "Today", dueUrgent: true, mine: true, created: "14 Dec" },
    { title: "Competitor audit, image models", status: "done", client: "Riverflow", due: "11 Dec", dueUrgent: false, mine: true, created: "14 Dec" },
  ];
  await prisma.kanbanTask.createMany({
    data: kanbanSeeds.map(({ client, ...t }, i) => ({ ...t, clientId: clients[client].id, position: i, studioId })),
  });

  const calendarSeeds = [
    { dayIndex: 0, startHour: 11.5, duration: 0.75, title: "Workshop prep with team", timeText: "11:30am", theme: "teal", hidden: false },
    { dayIndex: 1, startHour: 10, duration: 1, title: "Concept review with Bloom", timeText: "10am–11am", theme: "rust", hidden: false },
    { dayIndex: 3, startHour: 14, duration: 0.75, title: "Bloom identity presentation", timeText: "2pm", theme: "rust", hidden: false },
    { dayIndex: 4, startHour: 14, duration: 1, title: "Discovery workshop", timeText: "2pm–3pm", theme: "teal", hidden: false },
    { dayIndex: 2, startHour: 9, duration: 1, title: "Internal crit (Tentative)", timeText: "9am", theme: "slate", hidden: true },
    { dayIndex: 5, startHour: 11, duration: 1, title: "Client sync (Tentative)", timeText: "11am", theme: "indigo", hidden: true },
  ];
  await prisma.calendarEvent.createMany({
    data: calendarSeeds.map((e) => ({ ...e, weekOffset: 0, studioId })),
  });

  const invoiceSeeds = [
    { code: "INV-2026-046", description: "Brand Hub Retainer", client: "Bloom", due: "Due 20 Aug", amount: 3200, status: "Viewed" },
    { code: "INV-2026-041", description: "Brand rollout", client: "Bloom", due: "Due 15 Jun", amount: 2800, status: "Paid" },
    { code: "INV-2026-042", description: "Launch Campaign Sprint", client: "Whop", due: "Due 28 Dec", amount: 2650, status: "Pending" },
    { code: "INV-2026-039", description: "Identity System", client: "Riverflow", due: "Due 10 Jan", amount: 2200, status: "Pending" },
  ];
  for (const inv of invoiceSeeds) {
    const { client, ...invRest } = inv;
    await prisma.invoice.create({ data: { ...invRest, clientId: clients[client].id, studioId } });
  }

  await prisma.clientRequest.createMany({
    data: [
      { title: "Resize hero banner for LinkedIn launch", priority: "Normal", status: "Pending", created: "Today", clientId: clients.Bloom.id, studioId },
      { title: "Add dark mode toggle to creator pricing card", priority: "Urgent", status: "Pending", created: "Yesterday", clientId: clients.Whop.id, studioId },
    ],
  });

  await prisma.document.createMany({
    data: [
      { title: "Bloom SOW v2.4", description: "Scope, milestones, and licensing terms for identity rollout.", content: "Bloom Q1 Identity Proposal", studioId },
      { title: "Discovery Brief", description: "Stakeholder interviews, positioning notes, and tone guardrails.", content: "Discovery brief", studioId },
      { title: "Handoff Checklist", description: "Figma tokens, SVG exports, and web font verification.", content: "Handoff checklist", studioId },
    ],
  });

  await prisma.libraryItem.createMany({
    data: [
      ...["All clients", "Branding", "Photography", "Templates"].map((name, i) => ({ name, kind: "folder", position: i, studioId })),
      ...["bloom-wordmark.svg", "launch-deck-v3.pdf", "whop-hero-01.png", "syne-variable.woff2"].map((name, i) => ({ name, kind: "file", position: i, studioId })),
    ],
  });

  await prisma.artifact.createMany({
    data: [
      { title: "Brand guidelines v2.4", badge: "Live", description: "Interactive web book covering wordmark, typography, and colour tokens.", content: "Brand guidelines v2.4", position: 0, studioId },
      { title: "Landing page prototype", badge: "Draft", description: "Responsive landing page prototype for the Bloom identity launch.", content: "Landing page prototype", position: 1, studioId },
      { title: "Motion system spec", badge: "Live", description: "Easing curves, transitions, and motion tokens for the brand system.", content: "Motion system spec", position: 2, studioId },
    ],
  });

  await prisma.board.createMany({
    data: [
      { title: "Bloom — Visual direction", type: "moodboard", description: "Acid lime accent, midnight navy grid, bold extended type.", studioId },
      { title: "Q1 Campaign references", type: "moodboard", description: "Campaign imagery, layouts and reference boards.", studioId },
      { title: "Landing page wireframes", type: "wireframe", description: "Desktop and mobile landing page wireframes.", studioId },
    ],
  });

  await prisma.sticky.create({
    data: { text: "Hero direction: Acid lime accent on deep navy grid.", position: 0, studioId },
  });

  await prisma.studioRole.createMany({
    data: [
      { name: "Owner", sub: "Gum Third", locked: true, position: 0, studioId },
      { name: "Admin", sub: "No one yet", locked: false, position: 1, studioId },
      { name: "Director", sub: "No one yet", locked: false, position: 2, studioId },
      { name: "Designer", sub: "No one yet", locked: false, position: 3, studioId },
    ],
  });

  console.log("Seeded Studio OS sample data.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
