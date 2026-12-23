export type Subtask = { title: string; completed: boolean };
export type ProcessTask = {
  id: string;
  title: string;
  completed: boolean;
  subtasks: Subtask[];
};
export type ProcessItem = { id: string; title: string; tasks: ProcessTask[] };
export type ProcessPhase = {
  id: string;
  name: string;
  length: string;
  items: ProcessItem[];
};

export type ProjectPhasesInput = unknown;

export function normalizePhases(value: unknown): ProcessPhase[] {
  if (!Array.isArray(value)) return [];
  return value.map((phase, pi) => {
    const p = (phase ?? {}) as Record<string, unknown>;
    const rawItems = Array.isArray(p.items) ? p.items : [];
    return {
      id: String(p.id ?? `p-${pi}`),
      name: String(p.name ?? "Phase"),
      length: String(p.length ?? "1 week"),
      items: rawItems.map((item, ii) => {
        const it = (item ?? {}) as Record<string, unknown>;
        const rawTasks = Array.isArray(it.tasks) ? it.tasks : [];
        return {
          id: String(it.id ?? `i-${pi}-${ii}`),
          title: String(it.title ?? "Deliverable"),
          tasks: rawTasks.map((task, ti) => {
            const t = (task ?? {}) as Record<string, unknown>;
            const rawSubs = Array.isArray(t.subtasks) ? t.subtasks : [];
            return {
              id: String(t.id ?? `t-${pi}-${ii}-${ti}`),
              title: String(t.title ?? "Task"),
              completed: Boolean(t.completed),
              subtasks: rawSubs.map((sub, si) => {
                const s = (sub ?? {}) as Record<string, unknown>;
                return {
                  title: String(s.title ?? `Subtask ${si + 1}`),
                  completed: Boolean(s.completed),
                };
              }),
            };
          }),
        };
      }),
    };
  });
}

export function projectProgress(phases: ProcessPhase[]) {
  let total = 0;
  let done = 0;
  for (const phase of phases) {
    for (const item of phase.items) {
      for (const task of item.tasks) {
        total += 1;
        if (task.completed) done += 1;
      }
    }
  }
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

export function normalizeTeam(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v));
  return [];
}

export function money(amount: number, currency = "GBP") {
  const symbol = currency === "ZAR" ? "R" : currency === "USD" ? "$" : "£";
  return `${symbol}${amount.toLocaleString("en-GB")}`;
}
