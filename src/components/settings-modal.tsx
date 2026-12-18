"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { saveStudioSettings } from "@/app/(studio)/settings/actions";

export type StudioInfo = { name: string; color: string; currency: string };
export type SettingsUser = { name: string; email: string; role: string };
export type TeamMember = { id: string; name: string; email: string; role: string };

type Props = {
  open: boolean;
  onClose: () => void;
  user: SettingsUser;
  studio: StudioInfo;
  members: TeamMember[];
};

type NavItem = { id: string; label: string };
const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Account",
    items: [
      { id: "profile", label: "Profile" },
      { id: "appearance", label: "Appearance" },
      { id: "notifications", label: "Notifications" },
      { id: "connections", label: "Connections" },
    ],
  },
  {
    title: "Studio",
    items: [
      { id: "studio", label: "Studio" },
      { id: "team", label: "Team" },
      { id: "skills", label: "Skills" },
      { id: "apps", label: "Apps" },
    ],
  },
  {
    title: "Clients",
    items: [
      { id: "emails", label: "Emails" },
      { id: "welcome", label: "Welcome card" },
      { id: "helper", label: "Helper" },
      { id: "getting-paid", label: "Getting paid" },
      { id: "testimonial", label: "Testimonial" },
    ],
  },
  {
    title: "Plan",
    items: [
      { id: "billing", label: "Billing" },
      { id: "usage", label: "Usage" },
    ],
  },
];

const CURRENCIES: { label: string; code: string }[] = [
  { label: "£ GBP", code: "GBP" },
  { label: "R ZAR", code: "ZAR" },
  { label: "$ USD", code: "USD" },
  { label: "€ EUR", code: "EUR" },
];

type NotifItems = {
  approve: boolean;
  changes: boolean;
  clientMsg: boolean;
  teamMsg: boolean;
  teamDoc: boolean;
  mention: boolean;
  phaseDone: boolean;
  undoYes: boolean;
  formDone: boolean;
};

const NOTIF_ITEMS: { key: keyof NotifItems; label: string }[] = [
  { key: "approve", label: "Your client approves an item" },
  { key: "changes", label: "Your client asks for changes" },
  { key: "clientMsg", label: "Your client writes a message or a comment" },
  { key: "teamMsg", label: "A teammate writes a message or a comment" },
  { key: "teamDoc", label: "A teammate writes on a studio document, board or artifact" },
  { key: "mention", label: "Someone mentions you" },
  { key: "phaseDone", label: "A phase completes" },
  { key: "undoYes", label: "Your client takes back a yes" },
  { key: "formDone", label: "Your client finishes a form" },
];

type RolePerms = {
  everyClient: boolean;
  createClients: boolean;
  clientSettings: boolean;
  seeAsClient: boolean;
  tasks: string;
  library: string;
  boards: string;
  artifacts: string;
  brandHub: string;
  forms: string;
};

type Role = { id: string; locked: boolean; sub: string };

type Prefs = {
  appearanceMode: "system" | "light" | "dark";
  hue: number;
  intensity: number;
  folderStyle: "paper" | "plain";
  notifItems: NotifItems;
  emailFreq: string;
  studioAddress: string;
  language: string;
  timezone: string;
  meetingRoom: string;
  trackTime: boolean;
  myNotepad: boolean;
  emailGreeting: string;
  emailPreviewTab: "updates" | "invite";
  emailInviteEnabled: boolean;
  emailSignInCodeEnabled: boolean;
  emailUpdatesEnabled: boolean;
  paymentLink: string;
  paymentReminders: boolean;
  remBeforeDue: string;
  remOnDue: string;
  remAfterDue: string;
  remAgainEvery: string;
};

const card = "bg-[#18181b] border border-[#26262a] rounded-[10px]";
const inputCls =
  "bg-[#111113] border border-[#2f2f36] rounded-[7px] px-2.5 py-1.5 text-[12px] text-zinc-200 placeholder-zinc-500 outline-none";
const selectCls =
  "bg-[#111113] border border-[#323238] rounded-[7px] px-2.5 py-1.5 text-[12px] text-zinc-200 outline-none";
const btnGhost =
  "px-3 py-1.5 rounded-[7px] border border-[#323238] hover:bg-[#252528] text-[12px] font-medium text-zinc-200 shrink-0 transition-colors";
const btnWhite =
  "px-3.5 py-1.5 rounded-full bg-white hover:bg-zinc-200 text-[#0a0a0c] text-[12px] font-semibold transition-colors shrink-0";
const rowDivider = "px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3";
const rowTitle = "text-[13px] font-medium text-white";
const rowDesc = "text-[12px] text-zinc-400";

function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label?: string }) {
  return (
    <button
      type="button"
      aria-label={label ?? "Toggle"}
      aria-pressed={on}
      onClick={onChange}
      className={`hq-toggle ${on ? "on" : ""}`}
    >
      <span className="hq-toggle-knob" />
    </button>
  );
}

function MiniPreview({ mode, hue, intensity }: { mode: string; hue: number; intensity: number }) {
  if (mode === "light") {
    return (
      <div className="w-full h-[108px] rounded-[8px] bg-white border border-[#e4e4e7] overflow-hidden flex p-1.5 gap-1.5">
        <div className="w-[26%] bg-[#f4f4f5] rounded-[4px] p-1.5 space-y-1.5">
          <div className="h-1.5 w-3/4 bg-zinc-400 rounded-full" />
          <div className="h-1 w-full bg-zinc-300 rounded-full" />
          <div className="h-1 w-5/6 bg-zinc-300 rounded-full" />
        </div>
        <div className="flex-1 p-2 space-y-2">
          <div className="h-2 w-1/3 bg-zinc-800 rounded-full" />
          <div className="h-1.5 w-full bg-zinc-200 rounded-full" />
          <div className="h-1.5 w-4/5 bg-zinc-200 rounded-full" />
        </div>
      </div>
    );
  }
  if (mode === "system") {
    return (
      <div className="w-full h-[108px] rounded-[8px] border border-[#2a2a30] overflow-hidden flex">
        <div className="w-1/2 h-full bg-[#f4f4f5] p-1.5 flex gap-1.5">
          <div className="w-[52%] bg-[#e4e4e7] rounded-[4px] p-1.5 space-y-1.5">
            <div className="h-1.5 w-3/4 bg-zinc-500 rounded-full" />
            <div className="h-1 w-full bg-zinc-400 rounded-full" />
          </div>
          <div className="flex-1 pt-2 space-y-1.5">
            <div className="h-2 w-full bg-zinc-800 rounded-full" />
            <div className="h-1.5 w-full bg-zinc-300 rounded-full" />
          </div>
        </div>
        <div className="w-1/2 h-full bg-[#0e0e11] p-2 space-y-2">
          <div className="h-2 w-2/3 bg-zinc-200/80 rounded-full" />
          <div className="h-1.5 w-full bg-zinc-700 rounded-full" />
          <div className="h-1.5 w-4/5 bg-zinc-700 rounded-full" />
        </div>
      </div>
    );
  }
  if (mode === "custom") {
    const bg = `hsl(${hue}, ${Math.round(intensity * 0.45)}%, 10%)`;
    const side = `hsl(${hue}, ${Math.round(intensity * 0.5)}%, 13%)`;
    const bdr = `hsl(${hue}, ${Math.round(intensity * 0.4)}%, 22%)`;
    return (
      <div
        className="w-full h-[108px] rounded-[8px] overflow-hidden flex p-1.5 gap-1.5"
        style={{ background: bg, border: `1px solid ${bdr}` }}
      >
        <div className="w-[26%] rounded-[4px] p-1.5 space-y-1.5" style={{ background: side }}>
          <div className="h-1.5 w-3/4 bg-white/80 rounded-full" />
          <div className="h-1 w-full bg-white/25 rounded-full" />
          <div className="h-1 w-5/6 bg-white/25 rounded-full" />
        </div>
        <div className="flex-1 p-2 space-y-2">
          <div className="h-2 w-1/3 bg-white/85 rounded-full" />
          <div className="h-1.5 w-full bg-white/20 rounded-full" />
          <div className="h-1.5 w-4/5 bg-white/20 rounded-full" />
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-[108px] rounded-[8px] bg-[#0e0e11] border border-[#24242a] overflow-hidden flex p-1.5 gap-1.5">
      <div className="w-[26%] bg-[#16161a] rounded-[4px] p-1.5 space-y-1.5">
        <div className="h-1.5 w-3/4 bg-zinc-400 rounded-full" />
        <div className="h-1 w-full bg-zinc-700 rounded-full" />
        <div className="h-1 w-5/6 bg-zinc-700 rounded-full" />
      </div>
      <div className="flex-1 p-2 space-y-2">
        <div className="h-2 w-1/3 bg-zinc-200 rounded-full" />
        <div className="h-1.5 w-full bg-zinc-800 rounded-full" />
        <div className="h-1.5 w-4/5 bg-zinc-800 rounded-full" />
      </div>
    </div>
  );
}

function Waveform({
  type,
  value,
  max,
  hue,
}: {
  type: "hue" | "intensity";
  value: number;
  max: number;
  hue: number;
}) {
  const count = 64;
  const activeIdx = Math.round((value / max) * (count - 1));
  const bars = [];
  for (let i = 0; i < count; i++) {
    const dist = Math.abs(i - activeIdx);
    const height = dist === 0 ? 28 : Math.max(7, Math.round(24 * Math.exp(-(dist * dist) / 10)));
    let color = "#52525b";
    if (type === "hue") {
      color = `hsl(${Math.round((i / (count - 1)) * 360)}, 72%, ${dist === 0 ? 68 : 54}%)`;
    } else {
      const sat = Math.round((i / (count - 1)) * 90);
      color = dist === 0 ? "#f4f4f6" : `hsl(${hue}, ${sat}%, ${36 + Math.round((i / count) * 24)}%)`;
    }
    bars.push(
      <span
        key={i}
        className="block w-[2px] rounded-full transition-all duration-75"
        style={{ height, background: color, opacity: dist === 0 ? 1 : 0.72 }}
      />,
    );
  }
  return <div className="flex items-center justify-between h-8 pointer-events-none">{bars}</div>;
}

function NavIcon({ id }: { id: string }) {
  const paths: Record<string, React.ReactNode> = {
    profile: (<><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></>),
    appearance: (<><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-2 2.5-2H18a3 3 0 0 0 3-3 9 9 0 0 0-9-8.5z" /></>),
    notifications: (<><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>),
    connections: (<><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>),
    studio: (<><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h2m2 0h2M9 11h2m2 0h2M9 15h2m2 0h2" /></>),
    team: (<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>),
    skills: (<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>),
    apps: (<><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>),
    emails: (<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>),
    welcome: (<><path d="M18 11V6a2 2 0 0 0-4 0v5" /><path d="M14 10V4a2 2 0 0 0-4 0v6" /><path d="M10 10.5V6a2 2 0 0 0-4 0v8" /><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" /></>),
    helper: (<><circle cx="12" cy="12" r="9" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></>),
    "getting-paid": (<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>),
    testimonial: (<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />),
    billing: (<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M6 15h4" /></>),
    usage: (<path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />),
  };
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      {paths[id] ?? <circle cx="12" cy="12" r="9" />}
    </svg>
  );
}

export function SettingsModal({ open, onClose, user, studio, members }: Props) {
  const [active, setActive] = useState("studio");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [saving, startSaving] = useTransition();

  const [studioName, setStudioName] = useState(studio.name);
  const [studioColor, setStudioColor] = useState(studio.color);
  const [currencyCode, setCurrencyCode] = useState(
    CURRENCIES.some((c) => c.code === studio.currency) ? studio.currency : "ZAR",
  );

  const [rolesOpen, setRolesOpen] = useState(false);
  const [activeRole, setActiveRole] = useState("Admin");
  const [roles, setRoles] = useState<Role[]>([
    { id: "Owner", locked: true, sub: user.name },
    { id: "Admin", locked: false, sub: "No one yet" },
    { id: "Director", locked: false, sub: "No one yet" },
    { id: "Operations", locked: false, sub: "No one yet" },
    { id: "Designer", locked: false, sub: "No one yet" },
    { id: "Freelancer", locked: false, sub: "No one yet" },
  ]);
  const [perms, setPerms] = useState<RolePerms>({
    everyClient: true,
    createClients: true,
    clientSettings: true,
    seeAsClient: true,
    tasks: "Open",
    library: "Open",
    boards: "Open",
    artifacts: "Open",
    brandHub: "Edit",
    forms: "Edit",
  });

  const [prefs, setPrefs] = useState<Prefs>({
    appearanceMode: "dark",
    hue: 240,
    intensity: 50,
    folderStyle: "paper",
    notifItems: {
      approve: true,
      changes: true,
      clientMsg: true,
      teamMsg: true,
      teamDoc: false,
      mention: true,
      phaseDone: true,
      undoYes: true,
      formDone: true,
    },
    emailFreq: "As it happens",
    studioAddress: studio.name.toLowerCase().replace(/[^a-z0-9-]/g, ""),
    language: "English",
    timezone: "Johannesburg",
    meetingRoom: "",
    trackTime: true,
    myNotepad: true,
    emailGreeting: "First name",
    emailPreviewTab: "updates",
    emailInviteEnabled: false,
    emailSignInCodeEnabled: false,
    emailUpdatesEnabled: true,
    paymentLink: "",
    paymentReminders: false,
    remBeforeDue: "3 days",
    remOnDue: "On",
    remAfterDue: "3 days",
    remAgainEvery: "7 days",
  });

  const update = (patch: Partial<Prefs>) => setPrefs((p) => ({ ...p, ...patch }));

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2100);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (rolesOpen) setRolesOpen(false);
      else onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, rolesOpen, onClose]);

  if (!open) return null;

  const selectNav = (id: string) => {
    setActive(id);
    if (contentRef.current) contentRef.current.scrollTop = 0;
  };

  const saveStudio = () => {
    startSaving(async () => {
      const res = await saveStudioSettings({
        name: studioName,
        color: studioColor,
        currency: currencyCode,
      });
      showToast(res.ok ? "Studio settings saved" : (res.error ?? "Could not save"));
    });
  };

  const visibleGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter(
      (i) =>
        !search.trim() ||
        i.label.toLowerCase().includes(search.trim().toLowerCase()) ||
        g.title.toLowerCase().includes(search.trim().toLowerCase()),
    ),
  })).filter((g) => g.items.length > 0);

  // ---------------------------------------------------------------------
  // Views
  // ---------------------------------------------------------------------
  const viewProfile = () => (
    <div className={card}>
      <div className="px-4 py-3.5 border-b border-[#26262a] flex items-center gap-3">
        <div className="w-11 h-11 rounded-full avatar-striped border border-[#2f2f36] shrink-0" />
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-white truncate">{user.name}</div>
          <div className="text-[12px] text-zinc-400 truncate">{user.email}</div>
        </div>
      </div>
      <div className="divide-y divide-[#26262a]">
        <div className={rowDivider}>
          <div>
            <div className={rowTitle}>Role</div>
            <div className={rowDesc}>What you can open and change in this studio</div>
          </div>
          <span className="text-[12px] text-zinc-300">{user.role}</span>
        </div>
        <div className={rowDivider}>
          <div>
            <div className={rowTitle}>Studio</div>
            <div className={rowDesc}>{studioName}</div>
          </div>
        </div>
        <div className={rowDivider}>
          <div>
            <div className={rowTitle}>Sign out</div>
            <div className={rowDesc}>End this session on this device</div>
          </div>
          <form action="/api/auth/signout" method="POST">
            <button type="submit" className={btnGhost}>Sign out</button>
          </form>
        </div>
      </div>
    </div>
  );

  const viewAppearance = () => {
    const modes: { id: "system" | "light" | "dark"; label: string }[] = [
      { id: "system", label: "System" },
      { id: "light", label: "Light" },
      { id: "dark", label: "Dark" },
    ];
    return (
      <>
        <div className={`${card} p-4 space-y-3.5`}>
          <div>
            <div className="text-[13px] font-semibold text-white">Appearance</div>
            <div className="text-[12px] text-zinc-400 mt-0.5">System follows your computer. Your clients and your team see their own.</div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {modes.map((m) => {
              const sel = prefs.appearanceMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  className="text-left group"
                  onClick={() => {
                    update({ appearanceMode: m.id });
                    showToast(`Appearance: ${m.label}`);
                  }}
                >
                  <div className={`rounded-[10px] p-1 transition-all ${sel ? "ring-1 ring-white/90 bg-[#252528]/50" : "hover:ring-1 hover:ring-zinc-600"}`}>
                    <MiniPreview mode={m.id} hue={prefs.hue} intensity={prefs.intensity} />
                  </div>
                  <div className={`text-[12px] font-medium mt-2 ${sel ? "text-white" : "text-zinc-400 group-hover:text-zinc-200"}`}>{m.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className={`${card} p-4 space-y-3.5`}>
          <div>
            <div className="text-[13px] font-semibold text-white">Custom</div>
            <div className="text-[12px] text-zinc-400 mt-0.5">One colour across the whole app. Only you see it.</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-5 items-center">
            <div>
              <MiniPreview mode="custom" hue={prefs.hue} intensity={prefs.intensity} />
              <div className="text-[12px] font-medium text-zinc-300 mt-2">Custom</div>
            </div>
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <span className="w-16 text-[12px] text-zinc-300 shrink-0">Hue</span>
                <div className="relative flex-1 pt-4">
                  <span className="absolute -top-0.5 text-[11px] font-mono text-white -translate-x-1/2" style={{ left: `${(prefs.hue / 360) * 100}%` }}>{prefs.hue}</span>
                  <Waveform type="hue" value={prefs.hue} max={360} hue={prefs.hue} />
                  <input type="range" min={0} max={360} value={prefs.hue} onChange={(e) => update({ hue: Number(e.target.value) })} className="waveform-range absolute inset-x-0 bottom-0 h-8 w-full" aria-label="Hue" />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-16 text-[12px] text-zinc-300 shrink-0">Intensity</span>
                <div className="relative flex-1 pt-4">
                  <span className="absolute -top-0.5 text-[11px] font-mono text-white -translate-x-1/2" style={{ left: `${prefs.intensity}%` }}>{prefs.intensity}</span>
                  <Waveform type="intensity" value={prefs.intensity} max={100} hue={prefs.hue} />
                  <input type="range" min={0} max={100} value={prefs.intensity} onChange={(e) => update({ intensity: Number(e.target.value) })} className="waveform-range absolute inset-x-0 bottom-0 h-8 w-full" aria-label="Intensity" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={`${card} p-4 space-y-3.5`}>
          <div>
            <div className="text-[13px] font-semibold text-white">Library folders</div>
            <div className="text-[12px] text-zinc-400 mt-0.5">How folders look in your Library. Only you see this.</div>
          </div>
          <div className="grid grid-cols-2 gap-3 max-w-[440px]">
            {(["paper", "plain"] as const).map((style) => (
              <button key={style} type="button" className="text-left" onClick={() => { update({ folderStyle: style }); showToast(`Folder style: ${style === "paper" ? "Paper" : "Plain"}`); }}>
                <div className={`h-[96px] rounded-[10px] bg-[#131316] flex items-center justify-center border ${prefs.folderStyle === style ? "border-white/90" : "border-[#26262a]"}`}>
                  <div className="relative w-12 h-9">
                    {style === "paper" && <div className="absolute inset-x-1 -top-1.5 h-5 bg-white/90 rounded-[2px]" />}
                    <div className={`w-5 h-2.5 rounded-t-[3px] absolute ${style === "paper" ? "-top-2.5 bg-[#3a3a42]" : "-top-2 bg-[#323238]"} left-0`} />
                    <div className={`absolute inset-0 rounded-[4px] border ${style === "paper" ? "bg-[#484852] border-[#5a5a66]" : "bg-[#3c3c44] border-[#4a4a54]"}`} />
                  </div>
                </div>
                <div className={`text-[12px] font-medium mt-2 ${prefs.folderStyle === style ? "text-white" : "text-zinc-400"}`}>{style === "paper" ? "Paper" : "Plain"}</div>
              </button>
            ))}
          </div>
        </div>
      </>
    );
  };

  const connectCard = (name: string, desc: string, badge: React.ReactNode, action = "Connect") => (
    <div className={`${card} p-4 flex flex-col justify-between gap-3`}>
      <div className="flex items-start justify-between">
        <div className="w-8 h-8 rounded-lg bg-[#232328] border border-[#2f2f36] flex items-center justify-center text-[12px] font-bold text-zinc-200">{badge}</div>
        <button type="button" className="px-2.5 py-1 rounded-[7px] border border-[#323238] hover:bg-[#252528] text-[11.5px] font-medium text-zinc-200" onClick={() => showToast(`${name} connection started`)}>{action}</button>
      </div>
      <div>
        <div className="text-[13px] font-semibold text-white">{name}</div>
        <div className="text-[11.5px] text-zinc-400 mt-1 leading-snug">{desc}</div>
      </div>
    </div>
  );

  const viewConnections = () => (
    <>
      <div className="space-y-3">
        <div>
          <div className="text-[13.5px] font-semibold text-white">Connect your AI</div>
          <div className="text-[12px] text-zinc-400 mt-0.5">Claude, ChatGPT or Cursor works your HQ as you, with everything your seat can open</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {connectCard("Claude", "The Claude app, the web, your phone and Claude Code", "C")}
          {connectCard("ChatGPT", "ChatGPT on every device, and Codex in its app", "G")}
          {connectCard("Cursor", "Cursor's agent, in the editor", "Cu")}
        </div>
        <div className={`${card} px-4 py-3.5 flex items-center gap-3.5`}>
          <div className="relative w-10 h-10 rounded-full border border-dashed border-[#3a3a42] flex items-center justify-center text-zinc-300 shrink-0 text-[12px]">bot</div>
          <div>
            <div className="text-[13px] font-semibold text-white">bot</div>
            <div className="text-[12px] text-zinc-400 mt-0.5">Your AI. Tag @bot in a canvas comment to leave it a task. Clients never see it.</div>
          </div>
        </div>
      </div>
      <div className="space-y-3 pt-2">
        <div>
          <div className="text-[13.5px] font-semibold text-white">Account</div>
          <div className="text-[12px] text-zinc-400 mt-0.5">Connections of your own, on this studio. Teammates connect theirs, and nobody sees yours.</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {connectCard("Google Calendar", "Calls and deadlines go to Google Calendar, and its events show on your calendar", "31")}
          {connectCard("Calendar link", "Your calendar in Apple Calendar or Outlook, view only", "iCal", "Get the link")}
          {connectCard("GitHub", "A repository built and shown on a client's Artifacts", "GH")}
          {connectCard("Pinterest", "Keep a board in sync with your Pinterest business account", "P")}
        </div>
      </div>
    </>
  );

  const toggleRow = (key: keyof NotifItems, label: string) => (
    <div key={key} className="px-4 py-3 flex items-center justify-between gap-4">
      <span className="text-[12.5px] text-zinc-200">{label}</span>
      <Toggle on={prefs.notifItems[key]} label={label} onChange={() => update({ notifItems: { ...prefs.notifItems, [key]: !prefs.notifItems[key] } })} />
    </div>
  );

  const viewNotifications = () => (
    <>
      <div className={`${card} overflow-hidden`}>
        <div className="px-4 py-3.5 border-b border-[#26262a]">
          <div className="text-[13px] font-semibold text-white">Where you get them</div>
          <div className="text-[12px] text-zinc-400 mt-0.5">Every move on your clients&apos; projects is in the feed. Email adds a copy, as often as you pick below.</div>
        </div>
        <div className="divide-y divide-[#26262a]">
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className={rowTitle}>In app</div>
              <div className={rowDesc}>The feed on each client and the sidebar&apos;s count. Always on, it is the record.</div>
            </div>
            <span className="text-[12px] text-zinc-400 shrink-0">Always</span>
          </div>
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className={rowTitle}>Email</div>
              <div className={rowDesc}>{user.email}</div>
            </div>
            <select className={selectCls} value={prefs.emailFreq} onChange={(e) => { update({ emailFreq: e.target.value }); showToast(`Email frequency: ${e.target.value}`); }}>
              {["As it happens", "Daily digest", "Off"].map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className={rowTitle}>Desktop</div>
              <div className={rowDesc}>A move pops on this computer&apos;s screen while your HQ is not the window in front</div>
            </div>
            <button type="button" className={btnGhost} onClick={() => showToast("Desktop notifications turned on")}>Turn on</button>
          </div>
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className={rowTitle}>Slack</div>
              <div className={rowDesc}>Your clients&apos; moves posted to Slack as they happen. You pick which, below.</div>
            </div>
            <button type="button" className={btnGhost} onClick={() => showToast("Slack connection started")}>Connect</button>
          </div>
        </div>
      </div>

      <div className={`${card} overflow-hidden`}>
        <div className="px-4 py-3.5 border-b border-[#26262a]">
          <div className="text-[13px] font-semibold text-white">What gets sent</div>
          <div className="text-[12px] text-zinc-400 mt-0.5">Turn a move on and it reaches your email. Everything is in the feed either way.</div>
        </div>
        <div className="px-4 pt-3 pb-1 text-[11px] font-medium text-zinc-500 border-b border-[#26262a]/60">Moves on an item</div>
        <div className="divide-y divide-[#26262a]">{NOTIF_ITEMS.slice(0, 6).map((i) => toggleRow(i.key, i.label))}</div>
        <div className="px-4 pt-3 pb-1 text-[11px] font-medium text-zinc-500 border-t border-b border-[#26262a]/60">The project</div>
        <div className="divide-y divide-[#26262a]">{NOTIF_ITEMS.slice(6).map((i) => toggleRow(i.key, i.label))}</div>
      </div>
    </>
  );

  const viewStudio = () => (
    <>
      <div className="flex items-center gap-3.5 pb-1">
        <div className="relative w-12 h-12 rounded-[10px] border border-dashed border-[#3a3a42] bg-[#18181b] flex items-center justify-center text-[16px] font-semibold text-zinc-200" style={{ color: studioColor }}>
          {studioName.slice(0, 1).toUpperCase() || "S"}
          <span className="w-4 h-4 rounded-full bg-[#252528] border border-[#3a3a42] text-[10px] flex items-center justify-center absolute -bottom-1 -right-1 text-zinc-300">+</span>
        </div>
        <div className="text-[16px] font-semibold text-white">{studioName || "Studio"}</div>
      </div>

      <div className={`${card} overflow-hidden`}>
        <div className="px-4 py-3.5 border-b border-[#26262a]">
          <div className="text-[13px] font-semibold text-white">Your address</div>
          <div className="text-[12px] text-zinc-400 mt-0.5">Where your team works, and where your clients sign in and open their rooms.</div>
        </div>
        <div className="divide-y divide-[#26262a]">
          <div className={rowDivider}>
            <div>
              <div className={rowTitle}>Name</div>
              <div className={rowDesc}>Your studio&apos;s name, for your team and your clients</div>
            </div>
            <div className="flex items-center gap-2">
              <input className={`${inputCls} w-48`} value={studioName} onChange={(e) => setStudioName(e.target.value)} maxLength={80} />
              <button type="button" className={btnGhost} disabled={saving} onClick={saveStudio}>{saving ? "Saving…" : "Save"}</button>
            </div>
          </div>
          <div className={rowDivider}>
            <div>
              <div className={rowTitle}>Brand colour</div>
              <div className={rowDesc}>Plays on your studio badge and buttons</div>
            </div>
            <div className="flex items-center gap-2">
              <input type="color" className="h-8 w-12 rounded-md border border-[#2f2f36] bg-transparent" value={studioColor} onChange={(e) => setStudioColor(e.target.value)} aria-label="Brand colour" />
              <span className="text-[12px] font-mono text-zinc-300">{studioColor.toUpperCase()}</span>
            </div>
          </div>
          <div className={rowDivider}>
            <div>
              <div className={rowTitle}>Studio address</div>
              <div className={rowDesc}>Your studio&apos;s address, for your team and your clients</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-[#111113] border border-[#2f2f36] rounded-[7px] overflow-hidden text-[12px]">
                <input type="text" value={prefs.studioAddress} onChange={(e) => update({ studioAddress: e.target.value })} className="w-24 bg-transparent px-2.5 py-1.5 text-white outline-none" />
                <span className="pr-2.5 text-zinc-500">.designerhq.app</span>
              </div>
              <button type="button" className={btnGhost} onClick={() => showToast("Studio address saved")}>Save</button>
            </div>
          </div>
          <div className={rowDivider}>
            <div>
              <div className={rowTitle}>Icon</div>
              <div className={rowDesc}>Shows on the browser tab</div>
            </div>
            <div className="w-8 h-8 rounded-md bg-[#252528] border border-[#3a3a42] flex items-center justify-center text-[12px] font-semibold text-white">{studioName.slice(0, 1).toUpperCase() || "S"}</div>
          </div>
        </div>
      </div>

      <div className={`${card} overflow-hidden`}>
        <div className="px-4 py-3.5 border-b border-[#26262a]">
          <div className="text-[13px] font-semibold text-white">Your domain</div>
          <div className="text-[12px] text-zinc-400 mt-0.5">Your team, your clients and your emails all on your own domain</div>
        </div>
        <div className="p-4 space-y-3">
          <div className="rounded-[9px] bg-[#121215] border border-[#26262a] p-4 grid grid-cols-1 sm:grid-cols-[1fr_240px] gap-4 items-center">
            <div className="text-[18px] font-medium text-zinc-500 tracking-tight">custom-domain-example</div>
            <div className="rounded-lg bg-[#19191d] border border-[#2c2c34] overflow-hidden">
              <div className="px-2.5 py-1.5 bg-[#141417] border-b border-[#26262a] text-[10px] text-zinc-400 font-mono">custom-domain-example / acme</div>
              <div className="p-3 space-y-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-white text-[#0a0a0c] text-[9px] font-bold flex items-center justify-center">{studioName.slice(0, 1).toUpperCase() || "S"}</span>
                  <span className="text-[11px] font-medium text-white">{studioName}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="h-8 rounded bg-[#232329]" />
                  <div className="h-8 rounded bg-[#232329]" />
                </div>
              </div>
            </div>
          </div>
          <div className="text-[11.5px] text-zinc-400">One record at your DNS provider, and we take care of the rest, the certificate included.</div>
        </div>
        <div className="px-4 py-3 border-t border-[#26262a] flex items-center justify-between">
          <span className="text-[12px] text-zinc-400">Comes with Studio</span>
          <button type="button" className={btnGhost} onClick={() => { selectNav("billing"); showToast("Viewing plans"); }}>Pick a plan</button>
        </div>
      </div>

      <div className={`${card} px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div>
          <div className={rowTitle}>Language</div>
          <div className={rowDesc}>The language your team and your clients read. What anyone writes stays as written.</div>
        </div>
        <select className={selectCls} value={prefs.language} onChange={(e) => { update({ language: e.target.value }); showToast(`Language: ${e.target.value}`); }}>
          <option>English</option>
        </select>
      </div>

      <div className={`${card} overflow-hidden`}>
        <div className="px-4 py-3 border-b border-[#26262a] text-[13px] font-semibold text-white">Calls</div>
        <div className="divide-y divide-[#26262a]">
          <div className={rowDivider}>
            <div>
              <div className={rowTitle}>Time zone</div>
              <div className={rowDesc}>Dates your invoices and times what&apos;s sent on its own. Everyone sees each call at their own hour.</div>
            </div>
            <input type="text" value={prefs.timezone} onChange={(e) => update({ timezone: e.target.value })} className={`${inputCls} w-40 shrink-0`} />
          </div>
          <div className={rowDivider}>
            <div>
              <div className={rowTitle}>Meeting room</div>
              <div className={rowDesc}>On every call, for you and the client, unless that call has its own link</div>
            </div>
            <input type="text" value={prefs.meetingRoom} onChange={(e) => update({ meetingRoom: e.target.value })} placeholder="Meeting link URL" className={`${inputCls} w-48 shrink-0`} />
          </div>
        </div>
      </div>

      <div className={`${card} overflow-hidden`}>
        <div className="px-4 py-3 border-b border-[#26262a] text-[13px] font-semibold text-white">Finance</div>
        <div className="px-4 py-3.5 flex items-center justify-between gap-4">
          <div>
            <div className={rowTitle}>Currency</div>
            <div className={rowDesc}>New invoices start in it, and Finance and Home lead with it. A client billed in another currency keeps theirs.</div>
          </div>
          <select
            className={`${selectCls} shrink-0`}
            value={currencyCode}
            onChange={(e) => {
              const code = e.target.value;
              setCurrencyCode(code);
              saveStudioSettings({ name: studioName, color: studioColor, currency: code }).then((res) => {
                showToast(res.ok ? `Currency: ${CURRENCIES.find((c) => c.code === code)?.label ?? code}` : (res.error ?? "Could not save"));
              });
            }}
          >
            {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
          </select>
        </div>
      </div>

      <div className={`${card} overflow-hidden`}>
        <div className="px-4 py-3 border-b border-[#26262a] text-[13px] font-semibold text-white">Tools</div>
        <div className="divide-y divide-[#26262a]">
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className={rowTitle}>Track time</div>
              <div className={rowDesc}>The timer in your team&apos;s sidebar. Off hides it for everyone, the hours stay.</div>
            </div>
            <Toggle on={prefs.trackTime} label="Track time" onChange={() => update({ trackTime: !prefs.trackTime })} />
          </div>
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className={rowTitle}>My Notepad</div>
              <div className={rowDesc}>Each person&apos;s own notepad in the sidebar. Off hides it for everyone, the notes stay.</div>
            </div>
            <Toggle on={prefs.myNotepad} label="My Notepad" onChange={() => update({ myNotepad: !prefs.myNotepad })} />
          </div>
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className={rowTitle}>Sidebar</div>
              <div className={rowDesc}>Finance and the pages your team sees. A right click on the sidebar opens the same.</div>
            </div>
            <button type="button" className={btnGhost} onClick={() => showToast("Customize sidebar opened")}>Customize sidebar</button>
          </div>
          <div className="px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className={rowTitle}>Export everything</div>
              <div className={rowDesc}>Every client, project, document and file, in a zip, or a few for a big studio. It&apos;s made in the background and the link comes by email.</div>
            </div>
            <button type="button" className={btnGhost} onClick={() => showToast("Export started — link will arrive by email")}>Export</button>
          </div>
        </div>
      </div>
    </>
  );

  const viewTeam = () => (
    <div className={`${card} overflow-hidden`}>
      <div className="px-4 py-3.5 border-b border-[#26262a] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[13.5px] font-semibold text-white">Team</div>
          <div className="text-[12px] text-zinc-400 mt-0.5">Everyone in the studio and what they can open</div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[12px] text-zinc-400 mr-1">{members.length} of {members.length} seat{members.length === 1 ? "" : "s"}</span>
          <button type="button" className={btnGhost} onClick={() => setRolesOpen(true)}>Manage roles</button>
          <button type="button" className={btnWhite} onClick={() => showToast("Invite link copied")}>+ Invite</button>
        </div>
      </div>
      <div className="grid grid-cols-12 px-4 py-2 border-b border-[#26262a] text-[11px] font-medium text-zinc-500">
        <div className="col-span-6">Name</div>
        <div className="col-span-3">Role</div>
        <div className="col-span-3">Clients</div>
      </div>
      {members.map((m) => (
        <div key={m.id} className="grid grid-cols-12 items-center px-4 py-3.5 text-[12.5px] border-b border-[#26262a] last:border-b-0">
          <div className="col-span-6 flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full avatar-striped shrink-0 border border-[#2f2f36]" />
            <div className="min-w-0">
              <div className="font-medium text-white truncate">
                {m.name} {m.email === user.email && <span className="text-zinc-500 font-normal">&middot; you</span>}
              </div>
              <div className="text-[11.5px] text-zinc-400 truncate">{m.email}</div>
            </div>
          </div>
          <div className="col-span-3 pr-2">
            <select
              className={`${selectCls} w-full max-w-[120px]`}
              defaultValue={m.role === "OWNER" ? "Owner" : m.role === "MEMBER" ? "Member" : roles[0]?.id ?? "Owner"}
              onChange={(e) => showToast(`Role updated to ${e.target.value}`)}
            >
              {roles.map((r) => <option key={r.id}>{r.id}</option>)}
            </select>
          </div>
          <div className="col-span-3 flex items-center justify-between text-zinc-300">
            <span>Every client</span>
            <button type="button" className="text-zinc-500 hover:text-white px-1" onClick={() => showToast("Member options")}>···</button>
          </div>
        </div>
      ))}
    </div>
  );

  const viewSkills = () => (
    <div className={`${card} px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
      <div>
        <div className="text-[14px] font-semibold text-white">Skills</div>
        <div className="text-[12.5px] text-zinc-400 mt-1">Your studio&apos;s own skills, read by each person&apos;s agent, come with Core and Studio</div>
      </div>
      <button type="button" className={btnWhite} onClick={() => { selectNav("billing"); showToast("Viewing plans"); }}>See plans</button>
    </div>
  );

  const appCard = (name: string, desc: string, badge: React.ReactNode) => (
    <div className={`${card} p-4 flex flex-col justify-between gap-4`}>
      <div className="flex items-start justify-between">
        <div className="w-9 h-9 rounded-lg bg-[#232328] border border-[#2f2f36] flex items-center justify-center text-[12px] font-bold text-zinc-200">{badge}</div>
        <button type="button" className="px-3 py-1 rounded-[7px] border border-[#323238] hover:bg-[#252528] text-[11.5px] font-medium text-zinc-200" onClick={() => showToast(`${name} connection started`)}>Connect</button>
      </div>
      <div>
        <div className="text-[13px] font-semibold text-white">{name}</div>
        <div className="text-[12px] text-zinc-400 mt-1">{desc}</div>
      </div>
    </div>
  );

  const viewApps = () => (
    <div className="space-y-4">
      <div>
        <div className="text-[14px] font-semibold text-white">Studio</div>
        <div className="text-[12.5px] text-zinc-400 mt-0.5">Shared by everyone in the studio. Only an owner connects or disconnects one.</div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {appCard("Slack", "Your clients' moves posted to Slack as they happen", "S")}
        {appCard("Google Drive", "One folder per client, the files kept in Google Drive", "D")}
        {appCard("Dropbox", "One folder per client, the files kept in Dropbox", "Db")}
      </div>
    </div>
  );

  const viewEmails = () => {
    const isInvite = prefs.emailPreviewTab === "invite";
    return (
      <>
        <div className={`${card} p-5 space-y-4`}>
          <div>
            <div className="text-[13.5px] font-semibold text-white">Sender and greeting</div>
            <div className="text-[12px] text-zinc-400 mt-0.5">The sender, the greeting and the sign-off on every email your clients get. Type over any of them.</div>
          </div>
          <div className="bg-[#111113] border border-[#26262a] rounded-[10px] overflow-hidden text-[12.5px]">
            <div className="px-4 py-3 border-b border-[#26262a] space-y-1.5 text-[12px]">
              <div className="flex items-center gap-4">
                <span className="w-16 text-zinc-500 shrink-0">From</span>
                <span className="text-white font-medium">{studioName}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-16 text-zinc-500 shrink-0">Replies to</span>
                <span className="text-zinc-200">{user.email}</span>
              </div>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-zinc-200">
                <span>Hi</span>
                <select className="bg-[#1b1b1f] border border-[#323238] rounded-[6px] px-2 py-0.5 text-[12px] text-white outline-none" value={prefs.emailGreeting} onChange={(e) => { update({ emailGreeting: e.target.value }); showToast(`Greeting set to ${e.target.value}`); }}>
                  {["First name", "Full name", "There"].map((g) => <option key={g}>{g}</option>)}
                </select>
                <span>,</span>
              </div>
              <div className="space-y-2 py-1">
                <div className="h-1.5 w-4/5 bg-[#242429] rounded-full" />
                <div className="h-1.5 w-3/4 bg-[#242429] rounded-full" />
                <div className="h-1.5 w-1/2 bg-[#242429] rounded-full" />
              </div>
              <div className="text-zinc-200 font-medium">{studioName}</div>
            </div>
          </div>
        </div>

        <div className={`${card} overflow-hidden grid grid-cols-1 md:grid-cols-[220px_1fr]`}>
          <div className="border-b md:border-b-0 md:border-r border-[#26262a] p-3.5 space-y-4">
            <div className="space-y-1">
              <div className="px-2 pb-1 text-[11px] font-semibold text-zinc-400">Joining</div>
              <div className={`w-full px-2 py-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer transition-colors ${isInvite ? "bg-[#252528] text-white" : "text-zinc-300 hover:bg-[#1f1f24]"}`} onClick={() => update({ emailPreviewTab: "invite" })}>
                <span className="text-[12px]">The invite</span>
                <span onClick={(e) => e.stopPropagation()}>
                  <Toggle on={prefs.emailInviteEnabled} label="Invite email" onChange={() => update({ emailInviteEnabled: !prefs.emailInviteEnabled })} />
                </span>
              </div>
              <div className="w-full px-2 py-2 rounded-lg flex items-center justify-between gap-2 text-zinc-300" onClick={() => showToast("Sign-in code email preview")}>
                <span className="text-[12px]">The sign-in code</span>
                <span onClick={(e) => e.stopPropagation()}>
                  <Toggle on={prefs.emailSignInCodeEnabled} label="Sign-in code email" onChange={() => update({ emailSignInCodeEnabled: !prefs.emailSignInCodeEnabled })} />
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="px-2 pb-1 text-[11px] font-semibold text-zinc-400">Updates</div>
              <div className={`w-full px-2 py-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer transition-colors ${!isInvite ? "bg-[#252528] text-white" : "text-zinc-300 hover:bg-[#1f1f24]"}`} onClick={() => update({ emailPreviewTab: "updates" })}>
                <span className="text-[12px]">Updates</span>
                <span onClick={(e) => e.stopPropagation()}>
                  <Toggle on={prefs.emailUpdatesEnabled} label="Updates email" onChange={() => update({ emailUpdatesEnabled: !prefs.emailUpdatesEnabled })} />
                </span>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[14px] font-semibold text-white">{isInvite ? "The invite" : "Updates"}</div>
                <div className="text-[12px] text-zinc-400 mt-0.5">{isInvite ? "When you put someone on a project" : "Within 15 minutes. Money and signatures at once"}</div>
              </div>
              <button type="button" className={btnGhost} onClick={() => showToast(`Test ${isInvite ? "invite" : "updates"} email sent to ${user.email}`)}>Send me a test</button>
            </div>
            <div className="bg-[#111113] border border-[#26262a] rounded-[10px] overflow-hidden text-[12.5px]">
              <div className="px-4 py-3 border-b border-[#26262a] space-y-1.5 text-[12px]">
                <div className="flex gap-4"><span className="w-14 text-zinc-500 shrink-0">Subject</span><span className="text-zinc-200 font-medium">{isInvite ? `${studioName} added you to Brand identity` : "Brand identity · Invoice 024 is ready, and 2 more"}</span></div>
              </div>
              <div className="p-5 space-y-4 text-zinc-200 leading-relaxed">
                <div>Hi {prefs.emailGreeting === "There" ? "there" : prefs.emailGreeting === "Full name" ? "John Smith" : "John"},</div>
                <div>{isInvite ? "We've added you to Brand identity in the project room for Smith & Co." : "Here is what changed on your projects today."}</div>
                <div className="pt-1 text-zinc-300">{studioName}</div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  const viewWelcome = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[14px] font-semibold text-white">Welcome cards</div>
          <div className="text-[12.5px] text-zinc-400 mt-0.5">What a client reads the first time they open their room.</div>
        </div>
        <button type="button" className={btnWhite} onClick={() => showToast("Create new welcome card")}>+ New welcome card</button>
      </div>
      <div className="border border-dashed border-[#2e2e33] rounded-xl p-12 flex flex-col items-center justify-center text-center gap-4">
        <div className="text-[13px] text-zinc-400">No welcome card yet. Your clients land straight in their room.</div>
        <button type="button" className={btnGhost} onClick={() => showToast("Create new welcome card")}>+ New welcome card</button>
      </div>
    </div>
  );

  const viewHelper = () => (
    <div className={`${card} px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
      <div>
        <div className="text-[14px] font-semibold text-white">Your own Helper</div>
        <div className="text-[12.5px] text-zinc-400 mt-1">Give the Help your clients see your studio&apos;s name, face and way of working.</div>
      </div>
      <button type="button" className={btnWhite} onClick={() => { selectNav("billing"); showToast("Viewing plans"); }}>See plans</button>
    </div>
  );

  const viewGettingPaid = () => {
    const remOptions: { label: string; key: "remBeforeDue" | "remOnDue" | "remAfterDue" | "remAgainEvery"; options: string[] }[] = [
      { label: "Before it is due", key: "remBeforeDue", options: ["1 day", "3 days", "7 days", "Off"] },
      { label: "On the day it is due", key: "remOnDue", options: ["On", "Off"] },
      { label: "After it is due", key: "remAfterDue", options: ["1 day", "3 days", "7 days", "Off"] },
      { label: "Then again, every", key: "remAgainEvery", options: ["3 days", "7 days", "14 days", "Off"] },
    ];
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <div>
            <div className="text-[13.5px] font-semibold text-white">Your invoicing tool</div>
            <div className="text-[12px] text-zinc-400 mt-0.5">Connect Xero or QuickBooks</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {connectCard("Xero", "Invoices you send go into Xero, and it numbers them", "xero")}
            {connectCard("QuickBooks", "Invoices you send go into QuickBooks, and it numbers them", "qb")}
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <div className="text-[13.5px] font-semibold text-white">Card payments</div>
            <div className="text-[12px] text-zinc-400 mt-0.5">Clients pay by card into your own Stripe</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {connectCard("Stripe", "Clients pay your invoices by card, straight into your account", "S")}
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <div className="text-[13.5px] font-semibold text-white">Payment link</div>
            <div className="text-[12px] text-zinc-400 mt-0.5">A link of yours on every new invoice. Leave it empty and clients pay the way your invoice says.</div>
          </div>
          <div className={`${card} px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
            <div className="text-[12.5px]">
              <span className="font-medium text-white">Your own link</span>
              <span className="text-zinc-400 ml-2">You mark these paid yourself</span>
            </div>
            <input type="text" value={prefs.paymentLink} onChange={(e) => update({ paymentLink: e.target.value })} placeholder="https://" className={`${inputCls} w-full sm:w-48 shrink-0`} />
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[13.5px] font-semibold text-white">Payment reminders</div>
              <div className="text-[12px] text-zinc-400 mt-0.5">Emails to the client on the days below, until the invoice is paid. The words are in Emails.</div>
            </div>
            <Toggle on={prefs.paymentReminders} label="Payment reminders" onChange={() => { update({ paymentReminders: !prefs.paymentReminders }); showToast("Payment reminders updated"); }} />
          </div>
          <div className={`${card} overflow-hidden divide-y divide-[#26262a]`}>
            {remOptions.map((r) => (
              <div key={r.key} className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[12.5px] text-zinc-200">{r.label}</span>
                <select className={`${selectCls} min-w-[96px]`} value={prefs[r.key]} onChange={(e) => { update({ [r.key]: e.target.value } as Partial<Prefs>); showToast(`${r.label}: ${e.target.value}`); }}>
                  {r.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-[12.5px] font-semibold text-white">The emails</span>
              <button type="button" className={btnGhost} onClick={() => selectNav("emails")}>See the emails</button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const viewTestimonial = () => {
    const scripts = [
      { title: "The 6-point script", isDefault: true, count: "6 questions", stages: ["Internal struggle", "External struggle", "Skepticism", "Overcome", "External victory", "Internal victory"] },
      { title: "Rapid fire numbers", isDefault: false, count: "5 questions", stages: ["New customers", "Then and now", "Extra income", "Retention", "What people say"] },
    ];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[14px] font-semibold text-white">Scripts</div>
            <div className="text-[12.5px] text-zinc-400 mt-0.5">The questions a client answers on camera. You pick the script when you ask for a testimonial, the default first.</div>
          </div>
          <button type="button" className={btnWhite} onClick={() => showToast("Create new testimonial script")}>+ New script</button>
        </div>
        <div className="space-y-3">
          {scripts.map((s) => (
            <div key={s.title} className={`${card} p-4 space-y-3`}>
              <div className="flex items-center justify-between gap-3">
                <div className="text-[13px] font-semibold text-white">{s.title} {s.isDefault && <span className="text-zinc-300">★</span>}</div>
                <span className="text-[11.5px] text-zinc-400">{s.count}</span>
              </div>
              <div className="border border-dashed border-[#2e2e33] rounded-[8px] px-4 py-3 flex items-center gap-4 overflow-x-auto">
                {s.stages.map((st) => (
                  <div key={st} className="flex-1 min-w-[96px] flex flex-col gap-1.5">
                    <span className="text-[11.5px] text-zinc-200 whitespace-nowrap">{st}</span>
                    <span className="block h-[2px] w-full rounded-full bg-[#323238]" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const viewPlaceholder = (id: string) => {
    const title = id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
    return (
      <div className={`${card} p-6 space-y-2`}>
        <div className="text-[14px] font-semibold text-white">{title}</div>
        <div className="text-[12.5px] text-zinc-400">Your plan details will show here.</div>
      </div>
    );
  };

  const renderContent = () => {
    switch (active) {
      case "profile": return viewProfile();
      case "appearance": return viewAppearance();
      case "connections": return viewConnections();
      case "notifications": return viewNotifications();
      case "studio": return viewStudio();
      case "team": return viewTeam();
      case "skills": return viewSkills();
      case "apps": return viewApps();
      case "emails": return viewEmails();
      case "welcome": return viewWelcome();
      case "helper": return viewHelper();
      case "getting-paid": return viewGettingPaid();
      case "testimonial": return viewTestimonial();
      default: return viewPlaceholder(active);
    }
  };

  const setPerm = <K extends keyof RolePerms>(key: K, value: RolePerms[K]) =>
    setPerms((p) => ({ ...p, [key]: value }));

  const togRow = (key: "everyClient" | "createClients" | "clientSettings" | "seeAsClient", title: string, desc: string) => (
    <div className="py-3 flex items-center justify-between gap-4">
      <div>
        <div className="text-[12.5px] font-medium text-white">{title}</div>
        <div className="text-[11.5px] text-zinc-400 mt-0.5">{desc}</div>
      </div>
      <Toggle on={perms[key]} label={title} onChange={() => setPerm(key, !perms[key])} />
    </div>
  );

  const segRow = (key: "tasks" | "library" | "boards" | "artifacts" | "brandHub" | "forms", title: string, desc: string, options: string[]) => (
    <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div className="text-[12.5px] font-medium text-white">{title}</div>
        <div className="text-[11.5px] text-zinc-400 mt-0.5">{desc}</div>
      </div>
      <div className="flex items-center bg-[#111113] border border-[#2a2a30] rounded-[7px] p-0.5 shrink-0">
        {options.map((opt) => {
          const sel = perms[key] === opt;
          return (
            <button key={opt} type="button" onClick={() => setPerm(key, opt)} className={`px-2.5 py-1 rounded-[5px] text-[11px] font-medium transition-colors ${sel ? "bg-[#2a2a32] text-white" : "text-zinc-400 hover:text-zinc-200"}`}>{opt}</button>
          );
        })}
      </div>
    </div>
  );

  const rolesModal = rolesOpen ? (
    <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Roles" onClick={(e) => { if (e.target === e.currentTarget) setRolesOpen(false); }}>
      <div className="w-full max-w-[760px] h-[78vh] max-h-[680px] bg-[#141416] border border-[#2a2a30] rounded-[12px] shadow-2xl flex flex-col overflow-hidden text-zinc-200">
        <div className="h-12 px-5 border-b border-[#26262a] flex items-center justify-between shrink-0">
          <h3 className="text-[14px] font-semibold text-white">Roles</h3>
          <button type="button" aria-label="Close roles" onClick={() => setRolesOpen(false)} className="w-7 h-7 rounded-md hover:bg-[#252528] text-zinc-400 hover:text-white flex items-center justify-center text-lg leading-none">&times;</button>
        </div>
        <div className="flex-1 flex overflow-hidden min-h-0">
          <div className="w-[210px] border-r border-[#26262a] flex flex-col justify-between p-2.5 bg-[#121214] shrink-0">
            <div className="space-y-0.5 overflow-y-auto hq-dark-scroll">
              {roles.map((r) => {
                const sel = activeRole === r.id;
                return (
                  <button key={r.id} type="button" onClick={() => setActiveRole(r.id)} className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${sel ? "bg-[#252528] text-white" : "text-zinc-300 hover:bg-[#1a1a1d]"}`}>
                    <div className="flex items-center justify-between text-[12.5px] font-medium">
                      <span>{r.id}</span>
                      {r.locked && <span className="text-[10px] text-zinc-500">locked</span>}
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{r.sub}</div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                const name = `Custom ${roles.length}`;
                setRoles((rs) => [...rs, { id: name, locked: false, sub: "No one yet" }]);
                setActiveRole(name);
                showToast(`Created role "${name}"`);
              }}
              className="w-full flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[12.5px] text-zinc-400 hover:text-white hover:bg-[#1e1e22] transition-colors mt-2"
            >
              <span className="text-zinc-500">+</span> New role
            </button>
          </div>
          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex-1 overflow-y-auto p-6 space-y-6 hq-dark-scroll">
              <div>
                <div className="text-[16px] font-semibold text-white">{activeRole}</div>
                <div className="text-[12px] text-zinc-400 mt-0.5">{activeRole === "Owner" ? `${user.name} has this role` : "No one has this role yet"}</div>
              </div>
              <div className="space-y-1">
                <div className="text-[11.5px] font-semibold text-zinc-300 pb-1">Clients</div>
                <div className={`${card} px-4 divide-y divide-[#26262a]`}>
                  {togRow("everyClient", "Every client", "Every client, new ones too. Off, only the clients ticked on their row in Team.")}
                  {togRow("createClients", "Create clients", "Add new clients, each one on their list from the start. Off hides New client.")}
                  {togRow("clientSettings", "Client settings", "A client's settings, projects and people. Archiving a client or deleting a project needs Delete too.")}
                  {togRow("seeAsClient", "See as client", "Open a client's room as the client sees it. Off hides it.")}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[11.5px] font-semibold text-zinc-300 pb-1">On their clients</div>
                <div className={`${card} px-4 divide-y divide-[#26262a]`}>
                  {segRow("tasks", "Tasks", "A client's tasks, and the Tasks page", ["Hidden", "Open"])}
                  {segRow("library", "Library", "A client's files and folders", ["Hidden", "Open"])}
                  {segRow("boards", "Boards and Canvas", "Moodboards and the canvas", ["Hidden", "Open"])}
                  {segRow("artifacts", "Artifacts", "The tools, prototypes and sites made for a client's brand", ["Hidden", "Open"])}
                  {segRow("brandHub", "Brand Hub", "View reads it. Edit changes and publishes it.", ["Hidden", "View", "Edit"])}
                  {segRow("forms", "Forms and strategy", "View reads the answers. Edit makes forms and writes the strategy.", ["Hidden", "View", "Edit"])}
                </div>
              </div>
            </div>
            <div className="px-6 py-3 border-t border-[#26262a] flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (activeRole === "Owner") {
                    showToast("Owner role cannot be deleted");
                    return;
                  }
                  setRoles((rs) => rs.filter((r) => r.id !== activeRole));
                  setActiveRole("Owner");
                  showToast("Role deleted");
                }}
                className="text-[12px] text-zinc-400 hover:text-rose-400 transition-colors"
              >
                Delete role
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-label="Studio Settings"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="relative w-full max-w-[1080px] h-[86vh] max-h-[820px] bg-[#141416] border border-[#26262a] rounded-[12px] shadow-2xl flex overflow-hidden text-zinc-200">
          <button type="button" onClick={onClose} aria-label="Close settings" className="absolute top-3.5 right-4 z-20 w-7 h-7 rounded-md hover:bg-[#252528] text-zinc-400 hover:text-white flex items-center justify-center text-lg leading-none transition-colors">&times;</button>

          <aside className="w-[220px] bg-[#111113] border-r border-[#26262a] flex flex-col shrink-0">
            <div className="p-3 pb-2">
              <div className="relative">
                <svg className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search settings" className="w-full bg-[#1a1a1d] border border-[#26262a] focus:border-[#3e3e46] rounded-lg pl-8 pr-2.5 py-1.5 text-[12px] text-white placeholder-zinc-500 outline-none" />
              </div>
            </div>
            <nav className="flex-1 overflow-y-auto px-2.5 pb-4 pt-1 space-y-4 text-[12.5px] hq-dark-scroll">
              {visibleGroups.length === 0 && <div className="px-2.5 text-[12px] text-zinc-500">No settings match.</div>}
              {visibleGroups.map((group) => (
                <div key={group.title}>
                  <div className="px-2.5 mb-1 text-[11px] font-medium text-zinc-500">{group.title}</div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const isActive = active === item.id;
                      return (
                        <button key={item.id} type="button" onClick={() => selectNav(item.id)} className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-colors ${isActive ? "bg-[#252528] text-white font-medium" : "text-zinc-400 hover:text-zinc-200 hover:bg-[#1a1a1d]"}`}>
                          <span className={isActive ? "text-white" : "text-zinc-500"}><NavIcon id={item.id} /></span>
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>

          <div ref={contentRef} className="flex-1 overflow-y-auto px-6 sm:px-14 py-9 sm:py-11 hq-dark-scroll">
            <div className="max-w-[660px] mx-auto space-y-5">{renderContent()}</div>
          </div>
        </div>
      </div>

      {rolesModal}

      <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] pointer-events-none transition-all duration-200 ${toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
        <div className="bg-[#1b1b1f] border border-[#323238] text-white text-[12px] font-medium px-4 py-2 rounded-full shadow-2xl flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>{toast ?? "Saved"}</span>
        </div>
      </div>
    </>
  );
}
