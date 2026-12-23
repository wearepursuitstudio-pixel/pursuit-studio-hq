"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCalendarEvent } from "@/app/(studio)/calendar/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";

type CalEvent = {
  id: string;
  dayIndex: number;
  startHour: number;
  duration: number;
  title: string;
  timeText: string;
  theme: string;
  hidden: boolean;
};

const DAYS_DATA = [
  { label: "Mon", dateNum: 14 },
  { label: "Tue", dateNum: 15 },
  { label: "Wed", dateNum: 16 },
  { label: "Thu", dateNum: 17 },
  { label: "Fri", dateNum: 18 },
  { label: "Sat", dateNum: 19 },
  { label: "Sun", dateNum: 20 },
];

const EVENT_THEMES: Record<string, string> = {
  teal: "bg-[#122626] border-l-[3px] border-l-[#2DD4BF] text-[#99F6E4]",
  rust: "bg-[#2C1914] border-l-[3px] border-l-[#F97316] text-[#FDBA74]",
  slate: "bg-[#1B1B20] border-l-[3px] border-l-[#71717A] text-[#E4E4E7]",
  indigo: "bg-[#19192D] border-l-[3px] border-l-[#818CF8] text-[#C7D2FE]",
};

export function CalendarView({ events }: { events: CalEvent[] }) {
  const router = useRouter();
  const { toast } = useUi();
  const [mode, setMode] = useState<"week" | "month" | "timeline">("week");
  const [showHidden, setShowHidden] = useState(false);
  const [hourRowHeight, setHourRowHeight] = useState(58);
  const [weekOffset, setWeekOffset] = useState(0);
  const [modal, setModal] = useState<{ open: boolean; day: number; start: number }>({
    open: false,
    day: 1,
    start: 13,
  });
  const [title, setTitle] = useState("");
  const [day, setDay] = useState("1");
  const [theme, setTheme] = useState("rust");
  const [start, setStart] = useState("13");
  const [duration, setDuration] = useState("1");
  const [busy, setBusy] = useState(false);

  const hiddenCount = events.filter((e) => e.hidden).length;
  const shown = events.filter((e) => showHidden || !e.hidden);

  function openAddEventModal(dayIdx = 1, startHr = 13) {
    setModal({ open: true, day: dayIdx, start: startHr });
    setDay(String(dayIdx));
    const allowed = [9, 10, 11, 13, 14, 15, 16];
    setStart(String(allowed.includes(startHr) ? startHr : 13));
    setTitle("");
    setTheme("rust");
    setDuration("1");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || busy) return;
    setBusy(true);
    const res = await createCalendarEvent({
      title,
      dayIndex: Number(day),
      startHour: Number(start),
      duration: Number(duration),
      theme,
    });
    setBusy(false);
    if (!res.ok) {
      toast("Could not add event");
      return;
    }
    setModal({ open: false, day: modal.day, start: modal.start });
    const t = title.trim();
    toast(`Scheduled "${t}"`);
    router.refresh();
  }

  return (
    <section className="flex-1 flex flex-col overflow-hidden bg-canvas dotted-bg relative">
      <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 z-10">
        <div className="flex items-center bg-[#121216] border border-hairline rounded-[9px] p-0.5 text-[12px] font-medium">
          {(["week", "month", "timeline"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3 py-1 rounded-[7px] capitalize ${
                mode === m ? "bg-activePill text-white" : "text-textSecondary hover:text-white"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[12.5px] font-medium text-white mr-1">
            {14 + weekOffset * 7} to {20 + weekOffset * 7} Dec
          </span>
          <button
            onClick={() => setWeekOffset((v) => v - 1)}
            className="w-7 h-7 rounded-[7px] hover:bg-surface text-textSecondary hover:text-white"
          >
            &lt;
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            className="px-2.5 py-1 rounded-[7px] bg-surface border border-hairline text-[12px] text-white"
          >
            Today
          </button>
          <button
            onClick={() => setWeekOffset((v) => v + 1)}
            className="w-7 h-7 rounded-[7px] hover:bg-surface text-textSecondary hover:text-white"
          >
            &gt;
          </button>
          <button
            onClick={() => setShowHidden((v) => !v)}
            className="px-3 py-1.5 rounded-[8px] bg-surface border border-hairline text-[12px] text-white"
          >
            {showHidden ? "Showing hidden" : `${hiddenCount} hidden`}
          </button>
          <button
            onClick={() => openAddEventModal()}
            className="px-3.5 py-1.5 rounded-[8px] bg-white text-canvas font-semibold text-[12.5px]"
          >
            + Add event
          </button>
        </div>
      </div>

      {mode === "week" ? (
        <div className="flex-1 overflow-auto px-4 sm:px-6 pb-6">
          <div className="min-w-[820px] bg-[#101013] border border-hairline rounded-[14px] overflow-hidden flex flex-col">
            <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-hairline bg-[#121216]">
              <div className="border-r border-hairline p-2 flex items-start justify-center gap-2 text-textSecondary text-xs pt-2.5">
                <button
                  onClick={() => setHourRowHeight((v) => Math.max(46, v - 8))}
                  className="hover:text-white"
                >
                  &minus;
                </button>
                <button
                  onClick={() => setHourRowHeight((v) => Math.min(82, v + 8))}
                  className="hover:text-white"
                >
                  +
                </button>
              </div>
              <div className="col-span-7 grid grid-cols-7 divide-x divide-dashed divide-hairline">
                {DAYS_DATA.map((d, i) => (
                  <div key={d.label} className="p-2.5 text-[12px]">
                    <span className="text-textSecondary">{d.label}</span>{" "}
                    <span
                      className={
                        i === 0 && weekOffset === 0
                          ? "px-1.5 py-0.5 rounded bg-white text-canvas font-bold"
                          : "text-white"
                      }
                    >
                      {d.dateNum + weekOffset * 7}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative grid grid-cols-[56px_repeat(7,minmax(0,1fr))] bg-[#0F0F12]">
              <div className="border-r border-hairline">
                {Array.from({ length: 10 }, (_, i) => i + 8).map((h) => (
                  <div
                    key={h}
                    style={{ height: hourRowHeight }}
                    className="pr-2 pt-1 text-right text-[11px] text-textMuted"
                  >
                    {h < 12 ? `${h}am` : h === 12 ? "12pm" : `${h - 12}pm`}
                  </div>
                ))}
              </div>
              {DAYS_DATA.map((d, dayIdx) => (
                <div
                  key={d.label}
                  style={{ height: 10 * hourRowHeight }}
                  className={`relative ${dayIdx < 6 ? "border-r border-dashed border-hairline" : ""}`}
                >
                  {Array.from({ length: 10 }, (_, i) => i + 8).map((h) => (
                    <div
                      key={h}
                      style={{ height: hourRowHeight }}
                      className="border-b border-hairline/50 cursor-pointer"
                      onClick={() => openAddEventModal(dayIdx, h)}
                    />
                  ))}
                  {shown
                    .filter((e) => e.dayIndex === dayIdx)
                    .map((ev) => (
                      <button
                        key={ev.id}
                        style={{
                          top: (ev.startHour - 8) * hourRowHeight + 2,
                          height: Math.max(ev.duration * hourRowHeight - 4, 26),
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toast(ev.title);
                        }}
                        className={`absolute left-1 right-1 rounded-[7px] px-2 py-1 text-left ${
                          EVENT_THEMES[ev.theme] ?? EVENT_THEMES.slate
                        } text-[11.5px] font-medium truncate cursor-pointer`}
                      >
                        {ev.title} ({ev.timeText})
                      </button>
                    ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-auto px-4 sm:px-6 pb-6">
          <div className="bg-[#101013] border border-hairline rounded-[14px] p-5 space-y-2">
            <div className="text-[13.5px] font-semibold text-white mb-3">
              {mode.toUpperCase()} VIEW
            </div>
            {shown.map((e) => (
              <div
                key={e.id}
                className={`p-3 rounded-lg ${EVENT_THEMES[e.theme] ?? EVENT_THEMES.slate} flex justify-between gap-3`}
              >
                <span>{e.title}</span>
                <span className="text-xs opacity-75 shrink-0">
                  {DAYS_DATA[e.dayIndex]?.label} · {e.timeText}
                </span>
              </div>
            ))}
            {shown.length === 0 ? (
              <div className="text-[12.5px] text-textSecondary">No events scheduled.</div>
            ) : null}
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 overflow-hidden z-20 hidden lg:block">
        <div className="cursor-drift-a absolute top-[58%] left-[33.5%] w-3 h-3 rounded-full bg-sky-400/70 blur-[1px]" />
        <div className="cursor-drift-b absolute top-[65%] left-[51.5%] w-3 h-3 rounded-full bg-indigo-400/70 blur-[1px]" />
        <div className="cursor-drift-c absolute top-[72%] left-[81%] w-3 h-3 rounded-full bg-emerald-400/70 blur-[1px]" />
      </div>

      {modal.open ? (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#151519] border border-hairlineLight rounded-[14px] w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-semibold text-white">Add Calendar Event</h3>
              <button
                onClick={() => setModal({ ...modal, open: false })}
                className="text-textSecondary hover:text-white text-lg"
              >
                &times;
              </button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Event title"
                className="w-full bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[13px] text-white outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <Select
                  value={day}
                  onChange={setDay}
                  aria-label="Day"
                  options={DAYS_DATA.map((d, i) => ({ value: String(i), label: `${d.label} ${d.dateNum} Dec` }))}
                />
                <Select
                  value={theme}
                  onChange={setTheme}
                  aria-label="Event color"
                  options={[
                    { value: "rust", label: "Terracotta" },
                    { value: "teal", label: "Teal" },
                    { value: "indigo", label: "Indigo" },
                    { value: "slate", label: "Charcoal" },
                  ]}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Select
                  value={start}
                  onChange={setStart}
                  aria-label="Start time"
                  options={[
                    { value: "9", label: "9am" },
                    { value: "10", label: "10am" },
                    { value: "11", label: "11am" },
                    { value: "13", label: "1pm" },
                    { value: "14", label: "2pm" },
                    { value: "15", label: "3pm" },
                    { value: "16", label: "4pm" },
                  ]}
                />
                <Select
                  value={duration}
                  onChange={setDuration}
                  aria-label="Duration"
                  options={[
                    { value: "0.5", label: "30m" },
                    { value: "1", label: "1h" },
                    { value: "1.5", label: "1.5h" },
                  ]}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal({ ...modal, open: false })}
                  className="px-3 py-1.5 rounded-[8px] bg-surface text-[12px] text-textSecondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold disabled:opacity-60"
                >
                  Add Event
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}
