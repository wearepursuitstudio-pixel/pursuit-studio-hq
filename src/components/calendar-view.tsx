"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  EVENT_THEMES,
  REMINDERS,
  THEME_OPTIONS,
  addDays,
  createSeedEvents,
  dateKey,
  eventStartDate,
  formatHour,
  formatRange,
  parseDateKey,
  startOfWeek,
  weekRangeLabel,
  type CalendarEvent,
  type CalendarTheme,
} from "@/lib/calendar";

type Mode = "week" | "month" | "timeline";

const START_HOUR = 8;
const END_HOUR = 17;
const HOURS = Array.from(
  { length: END_HOUR - START_HOUR + 1 },
  (_, i) => START_HOUR + i,
);

const modalInput =
  "w-full rounded-[9px] border border-black/10 bg-zinc-50 px-3 py-2 text-[13px] outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-500";
const toolBtn =
  "flex items-center gap-1.5 rounded-[8px] border border-black/10 bg-white px-3 py-1.5 text-[12px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/25";

export function CalendarView() {
  const [today] = useState(() => new Date());
  const weekStart = startOfWeek(today);
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    createSeedEvents(today),
  );
  const [mode, setMode] = useState<Mode>("week");
  const [showHidden, setShowHidden] = useState(false);
  const [hourRowHeight, setHourRowHeight] = useState(62);
  const [weekOffset, setWeekOffset] = useState(0);
  const [now, setNow] = useState<Date | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [evTitle, setEvTitle] = useState("");
  const [evDay, setEvDay] = useState("1");
  const [evTheme, setEvTheme] = useState<CalendarTheme>("rust");
  const [evStart, setEvStart] = useState("13");
  const [evDuration, setEvDuration] = useState("1");

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setNow(new Date());
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }

  const todayKey = dateKey(today);
  const visibleWeekStart = addDays(weekStart, weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(visibleWeekStart, i));
  const rangeLabel = weekRangeLabel(visibleWeekStart);
  const hiddenCount = events.filter((e) => e.hidden).length;
  const visibleEvents = events.filter((e) => showHidden || !e.hidden);

  function openAddEvent(dayIndex?: number, startHour?: number) {
    const todayIdx = (today.getDay() + 6) % 7;
    setEvTitle("");
    setEvDay(String(dayIndex ?? (weekOffset === 0 ? todayIdx : 0)));
    setEvTheme("rust");
    setEvStart(String(startHour ?? 13));
    setEvDuration("1");
    setModalOpen(true);
  }

  function handleCreateEvent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = evTitle.trim();
    if (!title) return;
    const dayIndex = Number(evDay);
    const startHour = Number(evStart);
    const duration = Number(evDuration);
    setEvents((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        date: dateKey(days[dayIndex]),
        startHour,
        duration,
        title,
        theme: evTheme,
        hidden: false,
      },
    ]);
    setModalOpen(false);
    setMode("week");
    showToast(`Scheduled "${title}"`);
  }

  function goToday() {
    setWeekOffset(0);
    showToast(
      `Jumped to today (${today.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
      })})`,
    );
  }

  function pickDay(day: Date) {
    const target = startOfWeek(day);
    setWeekOffset(
      Math.round(
        (target.getTime() - weekStart.getTime()) / (7 * 86400000),
      ),
    );
    setMode("week");
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white dark:bg-zinc-950">
      {/* Top header bar */}
      <header className="z-10 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-black/10 px-4 sm:px-6 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-zinc-500"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <h1 className="text-[14px] font-medium tracking-tight">Calendar</h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden items-center gap-1.5 rounded-[8px] border border-black/10 bg-zinc-50 px-2.5 py-1.5 text-[12px] text-zinc-600 transition-colors hover:text-zinc-900 sm:flex dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Home HQ</span>
          </Link>

          <button
            type="button"
            onClick={() => openAddEvent()}
            className="flex items-center gap-1.5 rounded-[8px] bg-zinc-900 px-3.5 py-1.5 text-[12.5px] font-semibold text-white shadow-xs transition-all hover:opacity-90 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Add event</span>
          </button>
        </div>
      </header>

      {/* Sub-toolbar */}
      <div className="z-10 flex shrink-0 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center rounded-[9px] border border-black/10 bg-zinc-50 p-0.5 text-[12px] font-medium dark:border-white/10 dark:bg-white/[0.03]">
          {(["week", "month", "timeline"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`rounded-[7px] px-3 py-1 capitalize transition-colors ${
                mode === m
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-white/10 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 text-[12.5px] font-medium">{rangeLabel}</span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Previous week"
              onClick={() => setWeekOffset((o) => o - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-[7px] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-zinc-100"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goToday}
              className="rounded-[7px] border border-black/10 bg-white px-2.5 py-1 text-[12px] font-medium transition-colors hover:border-zinc-400 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/25"
            >
              Today
            </button>
            <button
              type="button"
              title="Next week"
              onClick={() => setWeekOffset((o) => o + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-[7px] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-zinc-100"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={() => showToast("Google & Apple Calendar sync ready")}
            className={`${toolBtn} hidden sm:flex`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-zinc-500"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <span>Link your calendar</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHidden((v) => !v)}
            aria-pressed={showHidden}
            className={toolBtn}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
              className="text-zinc-500"
            >
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="7" x2="17" y1="12" y2="12" />
              <line x1="10" x2="14" y1="18" y2="18" />
            </svg>
            <span>
              {showHidden ? `Showing ${hiddenCount} hidden` : `${hiddenCount} hidden`}
            </span>
          </button>
        </div>
      </div>

      {mode === "week" ? (
        <div className="flex-1 overflow-auto px-4 pb-6 sm:px-6">
          <div className="flex min-w-[820px] flex-col overflow-hidden rounded-[14px] border border-black/10 bg-white dark:border-white/10 dark:bg-white/[0.02]">
            {/* Day headers + all-day reminders */}
            <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-black/10 bg-zinc-50/70 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-start justify-center gap-2 border-r border-black/10 p-2 pt-2.5 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                <button
                  type="button"
                  title="Zoom out"
                  onClick={() =>
                    setHourRowHeight((h) => Math.max(46, h - 8))
                  }
                  className="px-1 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  &minus;
                </button>
                <button
                  type="button"
                  title="Zoom in"
                  onClick={() => setHourRowHeight((h) => Math.min(86, h + 8))}
                  className="px-1 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  +
                </button>
              </div>

              <div className="col-span-7 grid grid-cols-7 divide-x divide-dashed divide-black/10 dark:divide-white/10">
                {days.map((day, dayIdx) => {
                  const isToday =
                    weekOffset === 0 && dateKey(day) === todayKey;
                  const reminders =
                    weekOffset === 0
                      ? REMINDERS.filter((r) => r.dayOffset === dayIdx)
                      : [];
                  return (
                    <div
                      key={dayIdx}
                      className="flex min-h-[78px] flex-col justify-between p-2.5"
                    >
                      <div className="flex items-center gap-1.5 text-[12px]">
                        <span
                          className={
                            isToday
                              ? "font-medium text-zinc-900 dark:text-zinc-100"
                              : "text-zinc-500"
                          }
                        >
                          {day.toLocaleDateString("en-GB", {
                            weekday: "short",
                          })}
                        </span>
                        {isToday ? (
                          <span className="rounded-[5px] bg-zinc-900 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white dark:bg-zinc-100 dark:text-zinc-900">
                            {day.getDate()}
                          </span>
                        ) : (
                          <span className="text-zinc-500">{day.getDate()}</span>
                        )}
                      </div>
                      <div className="mt-2 space-y-1">
                        {reminders.map((rem) => (
                          <button
                            key={rem.text}
                            type="button"
                            onClick={() => showToast(rem.text)}
                            className="flex max-w-full items-center gap-1.5 truncate text-left text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                          >
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${rem.dot}`}
                            />
                            <span className="truncate">{rem.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Hourly grid */}
            <div className="relative grid grid-cols-[56px_repeat(7,minmax(0,1fr))]">
              <div className="flex flex-col border-r border-black/10 dark:border-white/10">
                {HOURS.map((h) => (
                  <div
                    key={h}
                    style={{ height: hourRowHeight }}
                    className="shrink-0 pr-2.5 pt-1 text-right text-[11px] text-zinc-400 dark:text-zinc-500"
                  >
                    {formatHour(h)}
                  </div>
                ))}
              </div>

              {days.map((day, dayIdx) => {
                const key = dateKey(day);
                const isToday = key === todayKey;
                const dayEvents = visibleEvents.filter((e) => e.date === key);
                const nowHours = now
                  ? now.getHours() + now.getMinutes() / 60
                  : null;
                const showNow =
                  now !== null &&
                  isToday &&
                  nowHours !== null &&
                  nowHours >= START_HOUR &&
                  nowHours <= END_HOUR + 1;

                return (
                  <div
                    key={dayIdx}
                    style={{ height: HOURS.length * hourRowHeight }}
                    className={`relative ${
                      dayIdx < 6
                        ? "border-r border-dashed border-black/10 dark:border-white/10"
                        : ""
                    }`}
                  >
                    {HOURS.map((h) => {
                      const canAdd = h < END_HOUR;
                      return (
                        <div
                          key={h}
                          onClick={() => canAdd && openAddEvent(dayIdx, h)}
                          title={
                            canAdd
                              ? `Add event on ${day.toLocaleDateString("en-GB", {
                                  weekday: "short",
                                })} ${day.getDate()} at ${formatHour(h)}`
                              : undefined
                          }
                          style={{ height: hourRowHeight }}
                          className={`border-b border-black/[0.07] transition-colors dark:border-white/[0.07] ${
                            canAdd
                              ? "cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                              : ""
                          }`}
                        />
                      );
                    })}

                    {showNow && nowHours !== null ? (
                      <div
                        style={{
                          top: (nowHours - START_HOUR) * hourRowHeight,
                        }}
                        className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
                      >
                        <span className="-ml-[3px] h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                        <div className="h-px flex-1 bg-zinc-900/80 dark:bg-zinc-100/80" />
                      </div>
                    ) : null}

                    {dayEvents.map((ev) => {
                      const theme = EVENT_THEMES[ev.theme];
                      const top =
                        (ev.startHour - START_HOUR) * hourRowHeight + 2;
                      const height = Math.max(
                        ev.duration * hourRowHeight - 4,
                        28,
                      );
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() =>
                            showToast(
                              `${ev.title} (${formatRange(
                                ev.startHour,
                                ev.duration,
                              )})`,
                            )
                          }
                          style={{ top, height }}
                          className={`absolute left-1 right-1 z-10 cursor-pointer overflow-hidden rounded-[7px] px-2.5 py-1.5 text-left shadow-xs transition-colors ${theme.bg} ${theme.border}`}
                        >
                          <div
                            className={`truncate text-[11.5px] font-medium leading-tight ${theme.title}`}
                          >
                            {ev.title}
                          </div>
                          {height >= 38 ? (
                            <div
                              className={`mt-0.5 truncate text-[10.5px] ${theme.sub}`}
                            >
                              {formatRange(ev.startHour, ev.duration)}
                            </div>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : mode === "month" ? (
        <MonthView
          anchor={visibleWeekStart}
          events={visibleEvents}
          todayKey={todayKey}
          onPickDay={pickDay}
        />
      ) : (
        <TimelineView
          weekStartDate={visibleWeekStart}
          events={visibleEvents}
          onViewSlot={() => setMode("week")}
        />
      )}

      {/* Add event modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add Calendar Event"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[14px] border border-black/10 bg-white p-5 shadow-2xl dark:border-white/15 dark:bg-zinc-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[14px] font-semibold">Add Calendar Event</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="text-lg leading-none text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateEvent} className="space-y-3.5">
              <div>
                <label
                  htmlFor="ev-title"
                  className="mb-1 block text-[11.5px] text-zinc-500"
                >
                  Event Title
                </label>
                <input
                  id="ev-title"
                  type="text"
                  required
                  autoFocus
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="e.g., Brand strategy alignment with Bloom"
                  className={modalInput}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ev-day"
                    className="mb-1 block text-[11.5px] text-zinc-500"
                  >
                    Day
                  </label>
                  <select
                    id="ev-day"
                    value={evDay}
                    onChange={(e) => setEvDay(e.target.value)}
                    className={modalInput}
                  >
                    {days.map((d, i) => (
                      <option key={i} value={String(i)}>
                        {d.toLocaleDateString("en-GB", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="ev-theme"
                    className="mb-1 block text-[11.5px] text-zinc-500"
                  >
                    Category Color
                  </label>
                  <select
                    id="ev-theme"
                    value={evTheme}
                    onChange={(e) =>
                      setEvTheme(e.target.value as CalendarTheme)
                    }
                    className={modalInput}
                  >
                    {THEME_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ev-start"
                    className="mb-1 block text-[11.5px] text-zinc-500"
                  >
                    Start Hour
                  </label>
                  <select
                    id="ev-start"
                    value={evStart}
                    onChange={(e) => setEvStart(e.target.value)}
                    className={modalInput}
                  >
                    {HOURS.filter((h) => h < END_HOUR).map((h) => (
                      <option key={h} value={String(h)}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="ev-duration"
                    className="mb-1 block text-[11.5px] text-zinc-500"
                  >
                    Duration
                  </label>
                  <select
                    id="ev-duration"
                    value={evDuration}
                    onChange={(e) => setEvDuration(e.target.value)}
                    className={modalInput}
                  >
                    <option value="0.5">30 mins</option>
                    <option value="1">1 hour</option>
                    <option value="1.5">1.5 hours</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-black/10 pt-3 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-[8px] bg-zinc-100 px-3.5 py-1.5 text-[12px] text-zinc-600 hover:text-zinc-900 dark:bg-white/10 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-[8px] bg-zinc-900 px-4 py-1.5 text-[12px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Add Event
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Toast */}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed bottom-4 right-4 z-50 transition-all duration-150 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <div className="flex items-center gap-2 rounded-[10px] border border-black/10 bg-zinc-900 px-3.5 py-2 text-[12px] font-medium text-white shadow-xl dark:border-white/15 dark:bg-zinc-100 dark:text-zinc-900">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand,#FC3E1C)]" />
          <span>{toast ?? ""}</span>
        </div>
      </div>
    </div>
  );
}

function MonthView({
  anchor,
  events,
  todayKey,
  onPickDay,
}: {
  anchor: Date;
  events: CalendarEvent[];
  todayKey: string;
  onPickDay: (day: Date) => void;
}) {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const first = new Date(year, month, 1, 12);
  const offset = (first.getDay() + 6) % 7;
  const start = addDays(first, -offset);
  const daysInMonth = new Date(year, month + 1, 0, 12).getDate();
  const weeks = Math.ceil((offset + daysInMonth) / 7);
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
  const monthLabel = anchor.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
  const monthCount = events.filter((e) => {
    const d = parseDateKey(e.date);
    return d.getFullYear() === year && d.getMonth() === month;
  }).length;

  return (
    <div className="flex-1 overflow-auto px-4 pb-6 sm:px-6">
      <div className="rounded-[14px] border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-[13.5px] font-semibold">{monthLabel}</h3>
          <span className="text-[11.5px] text-zinc-500">
            {monthCount} scheduled session{monthCount === 1 ? "" : "s"}
          </span>
        </div>
        <div className="mb-2 grid grid-cols-7 gap-2 text-center text-[11px] text-zinc-500">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {cells.map((day) => {
            const key = dateKey(day);
            const inMonth = day.getMonth() === month;
            const isToday = key === todayKey;
            const evs = events.filter((e) => e.date === key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onPickDay(day)}
                className={`min-h-[82px] rounded-[9px] border p-2 text-left transition-colors ${
                  isToday
                    ? "border-zinc-500 bg-zinc-100 dark:border-zinc-400 dark:bg-white/[0.07]"
                    : "border-black/[0.07] bg-zinc-50/60 hover:border-zinc-400 dark:border-white/[0.07] dark:bg-white/[0.02] dark:hover:border-white/25"
                } ${inMonth ? "" : "opacity-40"}`}
              >
                <div
                  className={`mb-1 text-[11px] font-medium ${
                    isToday
                      ? "text-zinc-900 dark:text-white"
                      : "text-zinc-500"
                  }`}
                >
                  {day.getDate()}
                </div>
                <div className="space-y-1">
                  {evs.map((e) => {
                    const theme = EVENT_THEMES[e.theme];
                    return (
                      <div
                        key={e.id}
                        className={`truncate rounded px-1.5 py-0.5 text-[10px] ${theme.bg} ${theme.title}`}
                      >
                        {e.title}
                      </div>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TimelineView({
  weekStartDate,
  events,
  onViewSlot,
}: {
  weekStartDate: Date;
  events: CalendarEvent[];
  onViewSlot: () => void;
}) {
  const startKey = dateKey(weekStartDate);
  const endKey = dateKey(addDays(weekStartDate, 6));
  const list = events
    .filter((e) => e.date >= startKey && e.date <= endKey)
    .sort((a, b) => eventStartDate(a).getTime() - eventStartDate(b).getTime());

  return (
    <div className="flex-1 overflow-auto px-4 pb-6 sm:px-6">
      <div className="space-y-3 rounded-[14px] border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[13.5px] font-semibold">
            Studio Timeline — {weekRangeLabel(weekStartDate)}
          </h3>
          <span className="text-[11.5px] text-zinc-500">
            Chronological deliverables &amp; reviews
          </span>
        </div>
        {list.length === 0 ? (
          <p className="py-4 text-[12.5px] text-zinc-500">
            No sessions this week.
          </p>
        ) : null}
        {list.map((ev) => {
          const theme = EVENT_THEMES[ev.theme];
          const d = parseDateKey(ev.date);
          return (
            <div
              key={ev.id}
              className={`flex items-center justify-between gap-3 rounded-[10px] p-3 ${theme.bg} ${theme.border}`}
            >
              <div className="min-w-0">
                <div
                  className={`truncate text-[12.5px] font-medium ${theme.title}`}
                >
                  {ev.title}
                </div>
                <div className={`mt-0.5 text-[11px] ${theme.sub}`}>
                  {d.toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}{" "}
                  &middot; {formatRange(ev.startHour, ev.duration)}
                </div>
              </div>
              <button
                type="button"
                onClick={onViewSlot}
                className="shrink-0 rounded bg-black/10 px-2.5 py-1 text-[11px] transition-colors hover:bg-black/20 dark:bg-black/30 dark:hover:bg-black/50"
              >
                View slot
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
