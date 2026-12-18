"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { saveBrandHub } from "@/app/(studio)/brand-hub/actions";
import {
  SECTION_META,
  type BrandFile,
  type BrandFont,
  type BrandHubStatus,
  type BrandImage,
  type BrandSectionContent,
  type BrandSectionKind,
  type Colour,
  type ColoursContent,
  type ImagesContent,
  type Logo,
  type LogosContent,
  type Resource,
  type ResourcesContent,
  type TypeStyle,
  type TypographyContent,
} from "@/lib/brand-hub";

export type BrandHubEditorSection = {
  id: string;
  kind: BrandSectionKind;
  title: string;
  content: BrandSectionContent;
};

export type BrandHubEditorProps = {
  hub: {
    id: string;
    title: string;
    slug: string;
    status: BrandHubStatus;
    coverImageUrl: string | null;
    updatedLabel: string;
  };
  clientName: string;
  sections: BrandHubEditorSection[];
};

const inputCls =
  "w-full rounded-[8px] border border-black/10 bg-transparent px-2.5 py-1.5 text-[13px] outline-none transition-colors focus:border-zinc-400 dark:border-white/10 dark:bg-white/[0.02] dark:focus:border-zinc-500";
const cardCls =
  "rounded-[11px] border border-black/10 bg-zinc-50/60 p-4 dark:border-white/10 dark:bg-white/[0.02]";
const addBtn =
  "rounded-[8px] border border-dashed border-black/20 px-3 py-1.5 text-[12px] text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-900 dark:border-white/20 dark:text-zinc-300 dark:hover:border-white/40 dark:hover:text-white";
const removeBtn =
  "cursor-pointer text-[11px] text-zinc-400 transition-colors hover:text-red-600 dark:hover:text-red-400";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-zinc-500">{label}</span>
      {children}
    </label>
  );
}

function replaceAt<T>(list: T[], index: number, next: T): T[] {
  return list.map((item, i) => (i === index ? next : item));
}

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function BrandHubEditor({
  hub,
  clientName,
  sections: initialSections,
}: BrandHubEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(hub.title);
  const [status, setStatus] = useState<BrandHubStatus>(hub.status);
  const [coverImageUrl, setCoverImageUrl] = useState(hub.coverImageUrl ?? "");
  const [sections, setSections] =
    useState<BrandHubEditorSection[]>(initialSections);
  const [activeId, setActiveId] = useState("general");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }

  function markDirty() {
    setDirty(true);
  }

  function updateSectionTitle(id: string, nextTitle: string) {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: nextTitle } : s)),
    );
    markDirty();
  }

  function updateContent(id: string, next: BrandSectionContent) {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, content: next } : s)),
    );
    markDirty();
  }

  const activeSection =
    activeId === "general"
      ? null
      : sections.find((s) => s.id === activeId) ?? null;

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    try {
      const result = await saveBrandHub({
        hubId: hub.id,
        title,
        coverImageUrl,
        status,
        sections: sections.map((s) => ({
          id: s.id,
          kind: s.kind,
          title: s.title,
          content: s.content,
        })),
      });
      if (!result.ok) {
        showToast(result.error);
        return;
      }
      setDirty(false);
      router.refresh();
      showToast("Changes saved");
    } catch {
      showToast("Could not save. Check the server and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white dark:bg-zinc-950">
      {/* Top bar */}
      <header className="z-10 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-black/10 px-4 sm:px-6 dark:border-white/10">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/dashboard"
            title="Back to Home"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border border-black/10 text-zinc-500 transition-colors hover:border-zinc-400 hover:text-zinc-900 dark:border-white/10 dark:hover:border-white/30 dark:hover:text-white"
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
          </Link>
          <span className="hidden text-[12px] text-zinc-500 sm:inline">
            Client
          </span>
          <span className="hidden h-4 w-px bg-black/10 sm:inline-block dark:bg-white/10" />
          <h1 className="truncate text-[13.5px] font-semibold tracking-tight">
            {clientName} &middot; Brand Hub
          </h1>
          {dirty ? (
            <span className="hidden shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 sm:inline dark:text-amber-300">
              Unsaved changes
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <select
            aria-label="Hub status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as BrandHubStatus);
              markDirty();
            }}
            className="hidden rounded-[8px] border border-black/10 bg-white px-2.5 py-1.5 text-[12px] outline-none focus:border-zinc-400 sm:block dark:border-white/10 dark:bg-white/[0.04] dark:focus:border-zinc-500"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>

          {status === "PUBLISHED" ? (
            <Link
              href={`/brand-hub/${hub.slug}`}
              target="_blank"
              className="flex items-center gap-1.5 rounded-[8px] border border-black/10 bg-white px-3 py-1.5 text-[12px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/25"
            >
              <span>Preview</span>
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" x2="21" y1="14" y2="3" />
              </svg>
            </Link>
          ) : (
            <span
              title="Set the status to Published and save to open the live page."
              className="hidden rounded-[8px] border border-black/10 px-3 py-1.5 text-[12px] text-zinc-400 sm:inline dark:border-white/10"
            >
              Preview
            </span>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty || saving}
            className="rounded-[8px] bg-zinc-900 px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition-all hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Section nav */}
        <aside className="hidden w-[228px] shrink-0 flex-col overflow-y-auto border-r border-black/10 bg-zinc-50/50 px-3 py-4 lg:flex dark:border-white/10 dark:bg-white/[0.02]">
          <div className="px-2 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
            Brand Hub
          </div>
          <nav className="space-y-0.5">
            <button
              type="button"
              onClick={() => setActiveId("general")}
              className={`flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-[12.5px] transition-colors ${
                activeId === "general"
                  ? "bg-black/[0.06] font-medium text-zinc-900 dark:bg-white/10 dark:text-white"
                  : "text-zinc-600 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
              }`}
            >
              <span className="w-4 font-mono text-[10px] text-zinc-400">
                00
              </span>
              Overview
            </button>
            {sections.map((section, i) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveId(section.id)}
                className={`flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-[12.5px] transition-colors ${
                  activeId === section.id
                    ? "bg-black/[0.06] font-medium text-zinc-900 dark:bg-white/10 dark:text-white"
                    : "text-zinc-600 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
                }`}
              >
                <span className="w-4 font-mono text-[10px] text-zinc-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="truncate">{section.title}</span>
              </button>
            ))}
          </nav>

          <div className="mt-auto px-2 pt-4 text-[10.5px] leading-relaxed text-zinc-400">
            Public link
            <div className="mt-1 break-all font-mono text-[10px] text-zinc-500">
              /brand-hub/{hub.slug}
            </div>
          </div>
        </aside>

        {/* Editor panel */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8 sm:py-8">
            <label className="mb-5 block lg:hidden">
              <span className="mb-1 block text-[11px] text-zinc-500">
                Section
              </span>
              <select
                value={activeId}
                onChange={(e) => setActiveId(e.target.value)}
                className={inputCls}
              >
                <option value="general">Overview</option>
                {sections.map((section, i) => (
                  <option key={section.id} value={section.id}>
                    {String(i + 1).padStart(2, "0")} {section.title}
                  </option>
                ))}
              </select>
            </label>

            {!activeSection ? (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[18px] font-semibold tracking-tight">
                    Overview
                  </h2>
                  <p className="mt-1 text-[12.5px] text-zinc-500">
                    Settings for the {clientName} brand hub.
                  </p>
                </div>
                <Field label="Hub title">
                  <input
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      markDirty();
                    }}
                    className={inputCls}
                  />
                </Field>
                <Field label="Public link slug">
                  <input value={hub.slug} readOnly className={`${inputCls} opacity-60`} />
                </Field>
                <Field label="Cover image URL (optional)">
                  <input
                    value={coverImageUrl}
                    onChange={(e) => {
                      setCoverImageUrl(e.target.value);
                      markDirty();
                    }}
                    placeholder="https://..."
                    className={inputCls}
                  />
                </Field>
                <div className={cardCls}>
                  <div className="text-[12px] font-medium">Publishing</div>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-500">
                    Status is set in the top bar. A published hub is visible on
                    its public link. A draft shows a 404 page.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="rounded-full border border-black/10 px-2 py-0.5 text-[11px] dark:border-white/15">
                      {status === "PUBLISHED" ? "Published" : "Draft"}
                    </span>
                    <span className="text-zinc-500">
                      Last updated {hub.updatedLabel}
                    </span>
                  </div>
                  {status === "PUBLISHED" ? (
                    <Link
                      href={`/brand-hub/${hub.slug}`}
                      target="_blank"
                      className="mt-3 inline-block text-[12px] font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
                    >
                      Open /brand-hub/{hub.slug}
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                    <span>{SECTION_META[activeSection.kind].label}</span>
                  </div>
                  <h2 className="mt-1 text-[18px] font-semibold tracking-tight">
                    Edit section
                  </h2>
                </div>
                <Field label="Section title">
                  <input
                    value={activeSection.title}
                    onChange={(e) =>
                      updateSectionTitle(activeSection.id, e.target.value)
                    }
                    className={inputCls}
                  />
                </Field>

                {activeSection.kind === "COLOURS" ? (
                  <ColoursEditor
                    content={activeSection.content as ColoursContent}
                    onChange={(c) => updateContent(activeSection.id, c)}
                  />
                ) : null}
                {activeSection.kind === "LOGOS" ? (
                  <LogosEditor
                    content={activeSection.content as LogosContent}
                    onChange={(c) => updateContent(activeSection.id, c)}
                  />
                ) : null}
                {activeSection.kind === "IMAGES" ? (
                  <ImagesEditor
                    content={activeSection.content as ImagesContent}
                    onChange={(c) => updateContent(activeSection.id, c)}
                  />
                ) : null}
                {activeSection.kind === "TYPOGRAPHY" ? (
                  <TypographyEditor
                    content={activeSection.content as TypographyContent}
                    onChange={(c) => updateContent(activeSection.id, c)}
                  />
                ) : null}
                {activeSection.kind === "RESOURCES" ? (
                  <ResourcesEditor
                    content={activeSection.content as ResourcesContent}
                    onChange={(c) => updateContent(activeSection.id, c)}
                  />
                ) : null}
              </div>
            )}
          </div>
        </main>
      </div>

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

function IntroField({
  value,
  onChange,
}: {
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label="Intro text">
      <textarea
        rows={2}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </Field>
  );
}

function ColoursEditor({
  content,
  onChange,
}: {
  content: ColoursContent;
  onChange: (next: ColoursContent) => void;
}) {
  function update(index: number, patch: Partial<Colour>) {
    onChange({
      ...content,
      colours: replaceAt(content.colours, index, {
        ...content.colours[index],
        ...patch,
      }),
    });
  }
  return (
    <div className="space-y-5">
      <IntroField
        value={content.intro}
        onChange={(intro) => onChange({ ...content, intro })}
      />
      <div className="space-y-3">
        {content.colours.map((colour, i) => (
          <div key={colour.id} className={cardCls}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[12px] font-medium">
                <span
                  className="h-4 w-4 rounded border border-black/10"
                  style={{ backgroundColor: colour.hex }}
                />
                Colour {i + 1}
              </span>
              <button
                type="button"
                className={removeBtn}
                onClick={() =>
                  onChange({
                    ...content,
                    colours: content.colours.filter((_, idx) => idx !== i),
                  })
                }
              >
                Remove
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name">
                <input
                  value={colour.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Hex">
                <input
                  value={colour.hex}
                  onChange={(e) => update(i, { hex: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="RGB">
                <input
                  value={colour.rgb ?? ""}
                  onChange={(e) => update(i, { rgb: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="CMYK">
                <input
                  value={colour.cmyk ?? ""}
                  onChange={(e) => update(i, { cmyk: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Usage">
                <input
                  value={colour.usage ?? ""}
                  onChange={(e) => update(i, { usage: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={addBtn}
        onClick={() =>
          onChange({
            ...content,
            colours: [
              ...content.colours,
              { id: newId(), name: "New colour", hex: "#000000" },
            ],
          })
        }
      >
        + Add colour
      </button>
    </div>
  );
}

function FileListEditor({
  files,
  onChange,
  emptyFile,
}: {
  files: BrandFile[];
  onChange: (files: BrandFile[]) => void;
  emptyFile: () => BrandFile;
}) {
  function update(index: number, patch: Partial<BrandFile>) {
    onChange(
      replaceAt(files, index, {
        ...files[index],
        ...patch,
      }),
    );
  }
  return (
    <div className="space-y-2.5">
      <div className="text-[11px] text-zinc-500">Files</div>
      {files.map((file, i) => (
        <div
          key={file.id}
          className="rounded-[9px] border border-black/[0.08] bg-white p-3 dark:border-white/10 dark:bg-zinc-950/40"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] text-zinc-400">File {i + 1}</span>
            <button
              type="button"
              className={removeBtn}
              onClick={() => onChange(files.filter((_, idx) => idx !== i))}
            >
              Remove
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Label">
              <input
                value={file.label}
                onChange={(e) => update(i, { label: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="File name">
              <input
                value={file.fileName}
                onChange={(e) => update(i, { fileName: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="URL">
              <input
                value={file.url}
                onChange={(e) => update(i, { url: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="MIME type">
              <input
                value={file.mimeType}
                onChange={(e) => update(i, { mimeType: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
        </div>
      ))}
      <button
        type="button"
        className={addBtn}
        onClick={() => onChange([...files, emptyFile()])}
      >
        + Add file
      </button>
    </div>
  );
}

function LogosEditor({
  content,
  onChange,
}: {
  content: LogosContent;
  onChange: (next: LogosContent) => void;
}) {
  function update(index: number, patch: Partial<Logo>) {
    onChange({
      ...content,
      logos: replaceAt(content.logos, index, {
        ...content.logos[index],
        ...patch,
      }),
    });
  }
  return (
    <div className="space-y-5">
      <IntroField
        value={content.intro}
        onChange={(intro) => onChange({ ...content, intro })}
      />
      <div className="space-y-3">
        {content.logos.map((logo, i) => (
          <div key={logo.id} className={cardCls}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[12px] font-medium">Logo {i + 1}</span>
              <button
                type="button"
                className={removeBtn}
                onClick={() =>
                  onChange({
                    ...content,
                    logos: content.logos.filter((_, idx) => idx !== i),
                  })
                }
              >
                Remove
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name">
                <input
                  value={logo.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Preview background">
                <select
                  value={logo.background}
                  onChange={(e) =>
                    update(i, {
                      background:
                        e.target.value === "LIGHT" ? "LIGHT" : "DARK",
                    })
                  }
                  className={inputCls}
                >
                  <option value="DARK">On dark</option>
                  <option value="LIGHT">On light</option>
                </select>
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Description">
                <input
                  value={logo.description ?? ""}
                  onChange={(e) => update(i, { description: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-4">
              <FileListEditor
                files={logo.files}
                onChange={(files) => update(i, { files })}
                emptyFile={() => ({
                  id: newId(),
                  label: "New file",
                  url: "",
                  fileName: "file",
                  mimeType: "application/octet-stream",
                })}
              />
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={addBtn}
        onClick={() =>
          onChange({
            ...content,
            logos: [
              ...content.logos,
              {
                id: newId(),
                name: "New logo",
                background: "DARK",
                files: [],
              },
            ],
          })
        }
      >
        + Add logo
      </button>
      <Field label="Logo rules (one per line)">
        <textarea
          rows={3}
          value={(content.rules ?? []).join("\n")}
          onChange={(e) =>
            onChange({
              ...content,
              rules: e.target.value
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean),
            })
          }
          className={inputCls}
        />
      </Field>
    </div>
  );
}

function ImagesEditor({
  content,
  onChange,
}: {
  content: ImagesContent;
  onChange: (next: ImagesContent) => void;
}) {
  function update(index: number, patch: Partial<BrandImage>) {
    onChange({
      ...content,
      images: replaceAt(content.images, index, {
        ...content.images[index],
        ...patch,
      }),
    });
  }
  return (
    <div className="space-y-5">
      <IntroField
        value={content.intro}
        onChange={(intro) => onChange({ ...content, intro })}
      />
      <div className="space-y-3">
        {content.images.map((image, i) => (
          <div key={image.id} className={cardCls}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[12px] font-medium">Image {i + 1}</span>
              <button
                type="button"
                className={removeBtn}
                onClick={() =>
                  onChange({
                    ...content,
                    images: content.images.filter((_, idx) => idx !== i),
                  })
                }
              >
                Remove
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Label">
                <input
                  value={image.label}
                  onChange={(e) => update(i, { label: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="File name">
                <input
                  value={image.fileName}
                  onChange={(e) => update(i, { fileName: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Image URL">
                <input
                  value={image.url}
                  onChange={(e) => update(i, { url: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="Alt text">
                <input
                  value={image.alt ?? ""}
                  onChange={(e) => update(i, { alt: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Credit">
                <input
                  value={image.credit ?? ""}
                  onChange={(e) => update(i, { credit: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Caption">
                <input
                  value={image.caption ?? ""}
                  onChange={(e) => update(i, { caption: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={addBtn}
        onClick={() =>
          onChange({
            ...content,
            images: [
              ...content.images,
              {
                id: newId(),
                label: "New image",
                url: "",
                fileName: "image.jpg",
                mimeType: "image/jpeg",
              },
            ],
          })
        }
      >
        + Add image
      </button>
    </div>
  );
}

function TypographyEditor({
  content,
  onChange,
}: {
  content: TypographyContent;
  onChange: (next: TypographyContent) => void;
}) {
  function updateFont(index: number, patch: Partial<BrandFont>) {
    onChange({
      ...content,
      fonts: replaceAt(content.fonts, index, {
        ...content.fonts[index],
        ...patch,
      }),
    });
  }
  function updateStyle(index: number, patch: Partial<TypeStyle>) {
    onChange({
      ...content,
      styles: replaceAt(content.styles ?? [], index, {
        ...(content.styles ?? [])[index],
        ...patch,
      }),
    });
  }
  const styles = content.styles ?? [];
  return (
    <div className="space-y-5">
      <IntroField
        value={content.intro}
        onChange={(intro) => onChange({ ...content, intro })}
      />

      <div className="space-y-3">
        {content.fonts.map((font, i) => (
          <div key={font.id} className={cardCls}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[12px] font-medium">Font {i + 1}</span>
              <button
                type="button"
                className={removeBtn}
                onClick={() =>
                  onChange({
                    ...content,
                    fonts: content.fonts.filter((_, idx) => idx !== i),
                  })
                }
              >
                Remove
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name">
                <input
                  value={font.name}
                  onChange={(e) => updateFont(i, { name: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Role (e.g. Headings)">
                <input
                  value={font.role}
                  onChange={(e) => updateFont(i, { role: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Weights (comma separated)">
                <input
                  value={font.weights.join(", ")}
                  onChange={(e) =>
                    updateFont(i, {
                      weights: e.target.value
                        .split(",")
                        .map((w) => w.trim())
                        .filter(Boolean),
                    })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label="CSS font family">
                <input
                  value={font.fontFamily}
                  onChange={(e) =>
                    updateFont(i, { fontFamily: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label="Specimen">
                <input
                  value={font.specimen ?? ""}
                  onChange={(e) => updateFont(i, { specimen: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Licence note">
                <input
                  value={font.licenceNote ?? ""}
                  onChange={(e) =>
                    updateFont(i, { licenceNote: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Usage">
                <input
                  value={font.usage ?? ""}
                  onChange={(e) => updateFont(i, { usage: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-4">
              <FileListEditor
                files={font.files}
                onChange={(files) => updateFont(i, { files })}
                emptyFile={() => ({
                  id: newId(),
                  label: "New font file",
                  url: "",
                  fileName: "font.woff2",
                  mimeType: "font/woff2",
                })}
              />
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={addBtn}
        onClick={() =>
          onChange({
            ...content,
            fonts: [
              ...content.fonts,
              {
                id: newId(),
                name: "New font",
                role: "Body",
                weights: ["400"],
                fontFamily: "sans-serif",
                files: [],
              },
            ],
          })
        }
      >
        + Add font
      </button>

      <div className="space-y-2.5">
        <div className="text-[11px] text-zinc-500">Type styles</div>
        {styles.map((style, i) => (
          <div
            key={`${style.name}-${i}`}
            className="rounded-[9px] border border-black/[0.08] bg-white p-3 dark:border-white/10 dark:bg-zinc-950/40"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] text-zinc-400">Style {i + 1}</span>
              <button
                type="button"
                className={removeBtn}
                onClick={() =>
                  onChange({
                    ...content,
                    styles: styles.filter((_, idx) => idx !== i),
                  })
                }
              >
                Remove
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <Field label="Name">
                <input
                  value={style.name}
                  onChange={(e) => updateStyle(i, { name: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Font">
                <select
                  value={style.fontId}
                  onChange={(e) =>
                    updateStyle(i, { fontId: e.target.value })
                  }
                  className={inputCls}
                >
                  {content.fonts.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Weight">
                <input
                  value={style.weight}
                  onChange={(e) => updateStyle(i, { weight: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Size">
                <input
                  value={style.size}
                  onChange={(e) => updateStyle(i, { size: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Line height">
                <input
                  value={style.lineHeight}
                  onChange={(e) =>
                    updateStyle(i, { lineHeight: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label="Letter spacing">
                <input
                  value={style.letterSpacing ?? ""}
                  onChange={(e) =>
                    updateStyle(i, { letterSpacing: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
            </div>
          </div>
        ))}
        <button
          type="button"
          className={addBtn}
          onClick={() =>
            onChange({
              ...content,
              styles: [
                ...styles,
                {
                  name: "New style",
                  fontId: content.fonts[0]?.id ?? "",
                  size: "16px",
                  weight: "400",
                  lineHeight: "1.5",
                },
              ],
            })
          }
        >
          + Add style
        </button>
      </div>
    </div>
  );
}

function ResourcesEditor({
  content,
  onChange,
}: {
  content: ResourcesContent;
  onChange: (next: ResourcesContent) => void;
}) {
  function update(index: number, patch: Partial<Resource>) {
    onChange({
      ...content,
      resources: replaceAt(content.resources, index, {
        ...content.resources[index],
        ...patch,
      }),
    });
  }
  return (
    <div className="space-y-5">
      <IntroField
        value={content.intro}
        onChange={(intro) => onChange({ ...content, intro })}
      />
      <div className="space-y-3">
        {content.resources.map((resource, i) => (
          <div key={resource.id} className={cardCls}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[12px] font-medium">
                Resource {i + 1}
              </span>
              <button
                type="button"
                className={removeBtn}
                onClick={() =>
                  onChange({
                    ...content,
                    resources: content.resources.filter((_, idx) => idx !== i),
                  })
                }
              >
                Remove
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Label">
                <input
                  value={resource.label}
                  onChange={(e) => update(i, { label: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="File name">
                <input
                  value={resource.fileName}
                  onChange={(e) => update(i, { fileName: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Description">
                <input
                  value={resource.description ?? ""}
                  onChange={(e) =>
                    update(i, { description: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="URL">
                <input
                  value={resource.url}
                  onChange={(e) => update(i, { url: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="MIME type">
                <input
                  value={resource.mimeType}
                  onChange={(e) => update(i, { mimeType: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className={addBtn}
        onClick={() =>
          onChange({
            ...content,
            resources: [
              ...content.resources,
              {
                id: newId(),
                label: "New resource",
                url: "",
                fileName: "file.pdf",
                mimeType: "application/pdf",
              },
            ],
          })
        }
      >
        + Add resource
      </button>
    </div>
  );
}
