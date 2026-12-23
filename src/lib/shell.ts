export type ShellClient = {
  id: string;
  name: string;
  glyph: string | null;
  color: string;
  textColor: string;
  process: string;
  fee: number;
  open: number;
  nav: Record<string, boolean> | null;
};

export type ShellMember = { id: string; name: string; email: string; role: string };

export type ShellRole = {
  id: string;
  name: string;
  sub: string;
  locked: boolean;
  perms: { everyClient?: boolean; brandHub?: string } | null;
};

export type ShellTemplate = {
  id: string;
  name: string;
  pricing: string;
  notes: string;
  phasesCount: number;
};

export type ShellStudio = {
  id: string;
  name: string;
  currency: string;
  appearanceMode: string;
  hue: number;
  intensity: number;
  trackTime: boolean;
  ownerRole: string;
  studioNav: Record<string, boolean> | null;
  rolePerms: { everyClient?: boolean; brandHub?: string } | null;
};

export type ShellHub = {
  id: string;
  slug: string;
  status: string;
  pendingChanges: number;
};

export const DEFAULT_STUDIO_NAV: Record<string, boolean> = {
  home: true,
  calendar: true,
  tasks: true,
  finance: true,
  documents: true,
  library: true,
  artifacts: true,
  boards: true,
  canvas: true,
  brandhub: true,
  process: true,
};

export const DEFAULT_CLIENT_NAV: Record<string, boolean> = {
  overview: true,
  tasks: true,
  finance: true,
  documents: true,
  library: true,
  artifacts: true,
  boards: true,
  canvas: true,
  brandhub: true,
  clientsettings: true,
};

export const CLIENT_VIEW_HIDDEN = new Set([
  "home",
  "calendar",
  "tasks",
  "finance",
  "process",
  "more",
]);

export const MODULE_TITLES: Record<string, string> = {
  home: "Home",
  overview: "Overview",
  tasks: "Tasks",
  finance: "Finance",
  documents: "Documents",
  library: "Library",
  artifacts: "Artifacts",
  boards: "Boards",
  canvas: "Canvas",
  brandhub: "Brand Hub",
  process: "Projects",
  calendar: "Calendar",
  clientsettings: "Client settings",
  more: "More",
};
