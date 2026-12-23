"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { selectClient } from "@/app/(studio)/actions";
import { Icon } from "@/components/icons";
import { useUi } from "@/components/ui-context";

export type ClientContextMenuState = {
  client: { id: string; name: string };
  x: number;
  y: number;
} | null;

const ITEM_CLASS =
  "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-[13px] font-medium text-left transition-colors outline-none hover:bg-[#242429] hover:text-white focus:bg-[#242429] focus:text-white";

export function ClientContextMenu({
  menu,
  onClose,
}: {
  menu: ClientContextMenuState;
  onClose: () => void;
}) {
  const { toast } = useUi();
  const menuRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; visibility: "hidden" | "visible" }>({
    left: 0,
    top: 0,
    visibility: "hidden",
  });

  useEffect(() => setMounted(true), []);

  useLayoutEffect(() => {
    if (!menu) return;
    const el = menuRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const margin = 8;
    const left = Math.min(Math.max(margin, menu.x), window.innerWidth - rect.width - margin);
    const top = Math.min(Math.max(margin, menu.y), window.innerHeight - rect.height - margin);
    setPos({ left, top, visibility: "visible" });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;

    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current?.contains(e.target as Node)) return;
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    const onScroll = () => onClose();
    const onResize = () => onClose();

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [menu, onClose]);

  useEffect(() => {
    if (!menu) return;
    const id = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    }, 0);
    return () => window.clearTimeout(id);
  }, [menu]);

  if (!menu || !mounted) return null;

  function onMenuKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [],
    );
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(index + 1) % items.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(index - 1 + items.length) % items.length].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1].focus();
    } else if (e.key === "Tab") {
      onClose();
    }
  }

  function openClient(clientId: string, target: "overview" | "client-settings" | "client-settings-invite") {
    onClose();
    void selectClient(clientId, target);
  }

  const iconClass = "w-4 h-4 shrink-0 text-[#A1A1AA]";

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={`Actions for ${menu.client.name}`}
      onKeyDown={onMenuKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed z-[100] w-[208px] p-1.5 rounded-[16px] bg-[#1B1B1E] border border-[#2E2E33] shadow-2xl"
      style={{ left: pos.left, top: pos.top, visibility: pos.visibility }}
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => openClient(menu.client.id, "overview")}
        className={`${ITEM_CLASS} text-textPrimary`}
      >
        <Icon name="expand" className={iconClass} />
        <span>Open</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => openClient(menu.client.id, "client-settings-invite")}
        className={`${ITEM_CLASS} text-textPrimary`}
      >
        <Icon name="invite" className={iconClass} />
        <span>Invite</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => openClient(menu.client.id, "client-settings")}
        className={`${ITEM_CLASS} text-textPrimary`}
      >
        <Icon name="sliders" className={iconClass} />
        <span>Client settings</span>
      </button>

      <div className="my-1.5 mx-1 h-px bg-[#2E2E33]" role="separator" />

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          toast("Delete client disabled in preview");
        }}
        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-[13px] font-medium text-left text-rose-400 transition-colors outline-none hover:bg-rose-500/10 hover:text-rose-300 focus:bg-rose-500/10 focus:text-rose-300"
      >
        <Icon name="trash" className="w-4 h-4 shrink-0" />
        <span>Delete client</span>
      </button>
    </div>,
    document.body,
  );
}
