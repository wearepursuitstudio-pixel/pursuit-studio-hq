"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export type SelectOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

const FIELD_CLASS =
  "w-full bg-[#0E0E11] border border-hairline hover:border-hairlineLight rounded-[8px] px-3 py-2 text-[12.5px] text-white";

export function Select({
  value,
  onChange,
  options,
  className,
  placeholder = "Select...",
  disabled = false,
  "aria-label": ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** Replaces the default field style. Layout and states stay built in. */
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0, visibility: "hidden" as "hidden" | "visible" });
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selected = options.find((o) => o.value === value);

  useEffect(() => setMounted(true), []);

  function openMenu(mode: "selected" | "first" | "last" = "selected") {
    if (disabled) return;
    const current = options.findIndex((o) => o.value === value);
    setHighlight(
      mode === "last"
        ? Math.max(0, options.length - 1)
        : mode === "first"
          ? 0
          : current >= 0
            ? current
            : 0,
    );
    setPos((p) => ({ ...p, visibility: "hidden" }));
    setOpen(true);
  }

  function closeMenu(focusTrigger = false) {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }

  function choose(option: SelectOption) {
    if (option.disabled) return;
    if (option.value !== value) onChange(option.value);
    closeMenu(true);
  }

  useLayoutEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!trigger || !menu) return;

    const rect = trigger.getBoundingClientRect();
    const gap = 6;
    const margin = 8;
    const menuHeight = menu.offsetHeight;
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUp = spaceBelow < menuHeight + gap && spaceAbove > spaceBelow;
    const width = Math.min(Math.max(rect.width, 150), window.innerWidth - margin * 2);
    const left = Math.min(Math.max(margin, rect.left), window.innerWidth - width - margin);
    const top = openUp
      ? Math.max(margin, rect.top - gap - menuHeight)
      : Math.min(rect.bottom + gap, window.innerHeight - menuHeight - margin);

    setPos({ top, left, width, visibility: "visible" });
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      closeMenu();
    };
    const onScroll = (e: Event) => {
      if (menuRef.current?.contains(e.target as Node)) return;
      closeMenu();
    };
    const onResize = () => closeMenu();

    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document
      .getElementById(`${listboxId}-opt-${highlight}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, highlight, listboxId]);

  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMenu(e.key === "ArrowUp" ? "last" : "selected");
      }
      return;
    }

    const enabled = options.map((o, i) => ({ o, i })).filter(({ o }) => !o.disabled);
    const moveHighlight = (step: 1 | -1) => {
      if (enabled.length === 0) return;
      const at = enabled.findIndex(({ i }) => i === highlight);
      const next = enabled[Math.min(enabled.length - 1, Math.max(0, (at < 0 ? 0 : at) + step))];
      if (next) setHighlight(next.i);
    };

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        moveHighlight(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveHighlight(-1);
        break;
      case "Home": {
        e.preventDefault();
        const first = enabled[0];
        if (first) setHighlight(first.i);
        break;
      }
      case "End": {
        e.preventDefault();
        const last = enabled[enabled.length - 1];
        if (last) setHighlight(last.i);
        break;
      }
      case "Enter":
      case " ": {
        e.preventDefault();
        const option = options[highlight];
        if (option) choose(option);
        break;
      }
      case "Escape":
        e.preventDefault();
        closeMenu();
        break;
      case "Tab":
        closeMenu();
        break;
      case "ArrowLeft":
      case "ArrowRight":
        closeMenu();
        break;
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu("selected"))}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open ? `${listboxId}-opt-${highlight}` : undefined}
        aria-label={ariaLabel}
        className={`inline-flex items-center justify-between gap-2 text-left outline-none transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
          className ?? FIELD_CLASS
        }`}
      >
        <span className={`truncate ${selected ? "" : "text-textMuted"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`w-3.5 h-3.5 shrink-0 text-textSecondary transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && mounted
        ? createPortal(
            <div
              ref={menuRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              className="fixed z-[100] p-1.5 rounded-[12px] bg-[#161619] border border-[#2A2A30] shadow-2xl max-h-[240px] overflow-y-auto"
              style={{ top: pos.top, left: pos.left, width: pos.width, visibility: pos.visibility }}
            >
              {options.length === 0 ? (
                <div className="px-2.5 py-2 text-[12px] text-textMuted">No options</div>
              ) : (
                options.map((option, i) => {
                  const isSelected = option.value === value;
                  const isHighlighted = i === highlight && !option.disabled;
                  return (
                    <button
                      key={`${option.value}-${i}`}
                      id={`${listboxId}-opt-${i}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onMouseEnter={() => {
                        if (!option.disabled) setHighlight(i);
                      }}
                      onClick={() => choose(option)}
                      className={`w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-[7px] text-left text-[12.5px] transition-colors ${
                        option.disabled
                          ? "text-textMuted cursor-not-allowed"
                          : isSelected || isHighlighted
                            ? "bg-[#222228] text-white"
                            : "text-textSecondary hover:bg-[#222228] hover:text-white"
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "opacity-100" : "opacity-0"}`}
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </button>
                  );
                })
              )}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
