export type CalendarTheme = "rust" | "teal" | "indigo" | "slate";

export type CalendarEvent = {
  id: string;
  /** Local date key: YYYY-MM-DD. */
  date: string;
  /** Start time in decimal hours, e.g. 11.5 = 11:30am. */
  startHour: number;
  /** Length in hours, e.g. 0.75 = 45 mins. */
  duration: number;
  title: string;
  theme: CalendarTheme;
  hidden: boolean;
};

export type CalendarReminder = {
  /** 0 = Monday … 6 = Sunday. */
  dayOffset: number;
  dot: string;
  text: string;
};

export type ThemeStyle = {
  bg: string;
  border: string;
  title: string;
  sub: string;
};

export const EVENT_THEMES: Record<CalendarTheme, ThemeStyle> = {
  teal: {
    bg: "bg-teal-500/10 hover:bg-teal-500/15 dark:bg-[#122626]/95 dark:hover:bg-[#162F2F]",
    border:
      "border border-teal-600/25 border-l-[3px] border-l-teal-500 dark:border-[#1E3B3B] dark:border-l-[#2DD4BF]",
    title: "text-teal-900 dark:text-[#99F6E4]",
    sub: "text-teal-700/80 dark:text-[#5EEAD4]/75",
  },
  rust: {
    bg: "bg-orange-500/10 hover:bg-orange-500/15 dark:bg-[#2C1914]/95 dark:hover:bg-[#361E18]",
    border:
      "border border-orange-600/25 border-l-[3px] border-l-orange-500 dark:border-[#45251D] dark:border-l-[#F97316]",
    title: "text-orange-900 dark:text-[#FDBA74]",
    sub: "text-orange-700/80 dark:text-[#FB923C]/75",
  },
  slate: {
    bg: "bg-zinc-500/10 hover:bg-zinc-500/15 dark:bg-[#1B1B20]/95 dark:hover:bg-[#222228]",
    border:
      "border border-zinc-500/25 border-l-[3px] border-l-zinc-500 dark:border-[#2B2B33] dark:border-l-[#71717A]",
    title: "text-zinc-800 dark:text-[#E4E4E7]",
    sub: "text-zinc-600 dark:text-[#A1A1AA]",
  },
  indigo: {
    bg: "bg-indigo-500/10 hover:bg-indigo-500/15 dark:bg-[#19192D]/95 dark:hover:bg-[#202038]",
    border:
      "border border-indigo-500/25 border-l-[3px] border-l-indigo-500 dark:border-[#292947] dark:border-l-[#818CF8]",
    title: "text-indigo-900 dark:text-[#C7D2FE]",
    sub: "text-indigo-700/80 dark:text-[#A5B4FC]/75",
  },
};

export const THEME_OPTIONS: { value: CalendarTheme; label: string }[] = [
  { value: "rust", label: "Terracotta (Client Review)" },
  { value: "teal", label: "Teal (Workshop)" },
  { value: "indigo", label: "Indigo (Presentation)" },
  { value: "slate", label: "Charcoal (Internal)" },
];

export const REMINDERS: CalendarReminder[] = [
  { dayOffset: 3, dot: "bg-indigo-400", text: "A reminder to sign off" },
  { dayOffset: 3, dot: "bg-zinc-500", text: "A reminder to sign invoice" },
];

/** Monday of the week that contains `d`. */
export function startOfWeek(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  const offset = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - offset);
  return x;
}

export function addDays(d: Date, days: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  x.setDate(x.getDate() + days);
  return x;
}

/** Local date key, e.g. "2026-12-15". */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

/** Exact start date and time of an event. */
export function eventStartDate(ev: Pick<CalendarEvent, "date" | "startHour">): Date {
  const d = parseDateKey(ev.date);
  const whole = Math.floor(ev.startHour);
  const minutes = Math.round((ev.startHour - whole) * 60);
  d.setHours(whole, minutes, 0, 0);
  return d;
}

/** Decimal hour to short time label: 8 → "8am", 11.5 → "11:30am". */
export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const minutes = Math.round((hour - whole) * 60);
  const suffix = whole >= 12 ? "pm" : "am";
  const h12 = whole % 12 === 0 ? 12 : whole % 12;
  return minutes === 0
    ? `${h12}${suffix}`
    : `${h12}:${String(minutes).padStart(2, "0")}${suffix}`;
}

export function formatRange(startHour: number, duration: number): string {
  return `${formatHour(startHour)} to ${formatHour(startHour + duration)}`;
}

/** Week label, e.g. "14 to 20 Dec". */
export function weekRangeLabel(weekStart: Date): string {
  const end = addDays(weekStart, 6);
  const startMonth = weekStart.toLocaleDateString("en-GB", { month: "short" });
  const endMonth = end.toLocaleDateString("en-GB", { month: "short" });
  if (weekStart.getMonth() === end.getMonth()) {
    return `${weekStart.getDate()} to ${end.getDate()} ${startMonth}`;
  }
  return `${weekStart.getDate()} ${startMonth} to ${end.getDate()} ${endMonth}`;
}

const SEED_EVENTS: {
  dayOffset: number;
  startHour: number;
  duration: number;
  title: string;
  theme: CalendarTheme;
  hidden?: boolean;
}[] = [
  {
    dayOffset: 0,
    startHour: 11.5,
    duration: 0.75,
    title: "Workshop prep with team",
    theme: "teal",
  },
  {
    dayOffset: 1,
    startHour: 10,
    duration: 1,
    title: "Concept review with Bloom",
    theme: "rust",
  },
  {
    dayOffset: 1,
    startHour: 16,
    duration: 0.75,
    title: "Proposal follow-up",
    theme: "slate",
  },
  {
    dayOffset: 3,
    startHour: 11,
    duration: 1,
    title: "Final files review",
    theme: "slate",
  },
  {
    dayOffset: 3,
    startHour: 14,
    duration: 0.5,
    title: "Bloom identity presentation",
    theme: "rust",
  },
  {
    dayOffset: 4,
    startHour: 14,
    duration: 1,
    title: "Discovery workshop",
    theme: "teal",
  },
  {
    dayOffset: 5,
    startHour: 15.5,
    duration: 1,
    title: "Strategy presentation",
    theme: "indigo",
  },
  {
    dayOffset: 2,
    startHour: 9,
    duration: 1,
    title: "Internal design crit (Tentative)",
    theme: "slate",
    hidden: true,
  },
  {
    dayOffset: 4,
    startHour: 10.5,
    duration: 1,
    title: "Whop asset sync (Tentative)",
    theme: "indigo",
    hidden: true,
  },
];

/** Dummy events for the current week (Mon 14 – Sun 20 Dec for 15 Dec 2026). */
export function createSeedEvents(anchor: Date = new Date()): CalendarEvent[] {
  const monday = startOfWeek(anchor);
  return SEED_EVENTS.map((seed, i) => ({
    id: `ev-${i + 1}`,
    date: dateKey(addDays(monday, seed.dayOffset)),
    startHour: seed.startHour,
    duration: seed.duration,
    title: seed.title,
    theme: seed.theme,
    hidden: seed.hidden ?? false,
  }));
}
