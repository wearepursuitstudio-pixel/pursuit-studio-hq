"use client";

import { useEffect, useRef, useState } from "react";
import {
  SECTION_META,
  type BrandHubStatus,
  type BrandSectionContentMap,
  type BrandSectionKind,
  type ColoursContent,
  type ImagesContent,
  type LogosContent,
  type ResourcesContent,
  type TypographyContent,
} from "@/lib/brand-hub";

export type BrandHubViewSection = {
  id: string;
  kind: BrandSectionKind;
  title: string;
  content: BrandSectionContentMap[BrandSectionKind];
};

export type BrandHubViewProps = {
  slug: string;
  clientName: string;
  title: string;
  status: BrandHubStatus;
  updatedLabel: string;
  studioName: string;
  sections: BrandHubViewSection[];
};

async function writeClipboard(value: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // fall back to the legacy copy command below
    }
  }
  const el = document.createElement("textarea");
  el.value = value;
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  const ok = document.execCommand("copy");
  el.remove();
  if (!ok) throw new Error("Copy failed");
}

function DownloadIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function BrandHubView({
  clientName,
  updatedLabel,
  studioName,
  sections,
}: BrandHubViewProps) {
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function showToast(message: string) {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2200);
  }

  async function copy(value: string, label = value) {
    try {
      await writeClipboard(value);
      showToast(`${label} copied`);
    } catch {
      showToast("Could not copy. Select the text and copy it manually.");
    }
  }

  const colourContent = sections.find((s) => s.kind === "COLOURS")?.content as
    | ColoursContent
    | undefined;
  const colours = colourContent?.colours ?? [];
  const coverColour =
    colours.find((c) => /midnight|navy|ink|dark/i.test(c.name))?.hex ??
    colours[0]?.hex ??
    "#0B1B3A";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Mobile header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-zinc-900/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <div className="truncate text-[13px] font-semibold uppercase tracking-[0.16em]">
            {clientName}
          </div>
          <div className="shrink-0 text-[11px] text-zinc-500">
            Updated {updatedLabel}
          </div>
        </div>
        <nav className="flex gap-4 overflow-x-auto px-5 pb-2.5 text-[12px]">
          {sections.map((section, i) => (
            <a
              key={section.id}
              href={`#${SECTION_META[section.kind].anchor}`}
              className="shrink-0 text-zinc-500 hover:text-zinc-100"
            >
              {String(i + 1).padStart(2, "0")} {SECTION_META[section.kind].label}
            </a>
          ))}
        </nav>
      </header>

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-white/10 bg-zinc-900 px-6 py-7 lg:flex">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[13px] font-bold text-white"
              style={{ backgroundColor: coverColour }}
            >
              {clientName.slice(0, 1).toUpperCase()}
            </span>
            <span className="truncate text-[16px] font-bold uppercase tracking-[0.14em]">
              {clientName}
            </span>
          </div>

          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="text-[13px] font-medium">Brand Hub</div>
            <div className="mt-0.5 text-[11.5px] text-zinc-500">
              Updated: {updatedLabel}
            </div>
          </div>

          <nav className="mt-5 flex-1 space-y-0.5 overflow-y-auto border-t border-white/10 pt-4">
            {sections.map((section, i) => (
              <a
                key={section.id}
                href={`#${SECTION_META[section.kind].anchor}`}
                className="flex items-baseline gap-3 rounded-md px-2 py-2 text-[13px] text-zinc-300 transition-colors hover:bg-white/[0.04] hover:text-zinc-100"
              >
                <span className="w-5 shrink-0 font-mono text-[10.5px] text-zinc-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="truncate">{section.title}</span>
              </a>
            ))}
          </nav>

          <div className="mt-4 border-t border-white/10 pt-4 text-[10.5px] leading-relaxed text-zinc-500">
            A live brand guide by {studioName}.
          </div>
        </aside>

        {/* Document */}
        <main className="min-w-0 flex-1">
          <section
            className="flex min-h-[400px] flex-col items-center justify-center px-6 py-20 text-center"
            style={{ backgroundColor: coverColour }}
          >
            <h1 className="text-5xl font-bold uppercase leading-[0.95] tracking-tight text-white sm:text-6xl md:text-7xl">
              {clientName}
            </h1>
            <p className="mt-3 text-3xl font-semibold uppercase tracking-[0.2em] text-white/35 sm:text-4xl md:text-5xl">
              Brand Book
            </p>
            <p className="mt-7 text-[11px] uppercase tracking-[0.28em] text-white/45">
              Brand Hub &middot; Updated {updatedLabel}
            </p>
          </section>

          {sections.map((section, index) => (
            <section
              key={section.id}
              id={SECTION_META[section.kind].anchor}
              className="scroll-mt-24 border-b border-white/10 px-6 py-14 sm:px-10 md:px-14 lg:scroll-mt-0"
            >
              <div className="max-w-6xl">
                <div className="mb-2 flex items-center gap-3 text-[10.5px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span className="h-px w-8 bg-zinc-400/70" />
                  <span>{SECTION_META[section.kind].label}</span>
                </div>
                <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                  {section.title}
                </h2>
                {section.kind === "COLOURS" ? (
                  <ColoursSection
                    content={section.content as ColoursContent}
                    onCopy={copy}
                  />
                ) : null}
                {section.kind === "LOGOS" ? (
                  <LogosSection content={section.content as LogosContent} />
                ) : null}
                {section.kind === "IMAGES" ? (
                  <ImagesSection content={section.content as ImagesContent} />
                ) : null}
                {section.kind === "TYPOGRAPHY" ? (
                  <TypographySection
                    content={section.content as TypographyContent}
                    onCopy={copy}
                  />
                ) : null}
                {section.kind === "RESOURCES" ? (
                  <ResourcesSection
                    content={section.content as ResourcesContent}
                  />
                ) : null}
              </div>
            </section>
          ))}

          <footer className="flex flex-wrap items-center justify-between gap-2 px-6 py-8 text-[11.5px] text-zinc-500 sm:px-10 md:px-14">
            <span>
              {clientName} Brand Hub &middot; {updatedLabel}
            </span>
            <span>Prepared by {studioName}</span>
          </footer>
        </main>
      </div>

      {/* Copy toast */}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed bottom-4 right-4 z-50 transition-all duration-150 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <div className="flex max-w-xs items-center gap-2 rounded-[10px] border border-white/10 bg-zinc-900 px-3.5 py-2 text-[12px] font-medium text-white shadow-xl">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: coverColour }}
          />
          <span>{toast ?? ""}</span>
        </div>
      </div>
    </div>
  );
}

function Intro({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-zinc-500">
      {text}
    </p>
  );
}

function ColoursSection({
  content,
  onCopy,
}: {
  content: ColoursContent;
  onCopy: (value: string, label?: string) => void;
}) {
  return (
    <>
      <Intro text={content.intro} />
      {content.colours.length === 0 ? (
        <p className="mt-8 text-[13px] text-zinc-500">No colours yet.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {content.colours.map((colour) => (
            <div
              key={colour.id}
              className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-sm"
            >
              <button
                type="button"
                onClick={() => onCopy(colour.hex)}
                title={`Copy ${colour.hex}`}
                className="group relative block h-36 w-full cursor-pointer"
                style={{ backgroundColor: colour.hex }}
              >
                <span className="absolute right-3 top-3 rounded-md bg-black/55 px-2 py-1 text-[10.5px] font-medium text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                  Click to copy
                </span>
              </button>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-[14px] font-medium">
                    {colour.name}
                  </div>
                  <button
                    type="button"
                    onClick={() => onCopy(colour.hex)}
                    title={`Copy ${colour.hex}`}
                    className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 font-mono text-[11px] transition-colors hover:bg-zinc-800"
                  >
                    <CopyIcon />
                    {colour.hex}
                  </button>
                </div>
                <dl className="mt-2.5 space-y-1 text-[11.5px] text-zinc-500">
                  {colour.rgb ? (
                    <div>
                      <dt className="inline text-zinc-500">RGB </dt>
                      <dd className="inline">{colour.rgb}</dd>
                    </div>
                  ) : null}
                  {colour.cmyk ? (
                    <div>
                      <dt className="inline text-zinc-500">CMYK </dt>
                      <dd className="inline">{colour.cmyk}</dd>
                    </div>
                  ) : null}
                </dl>
                {colour.usage ? (
                  <p className="mt-2.5 text-[12px] leading-snug text-zinc-500">
                    {colour.usage}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function FileDownloadLink({
  href,
  fileName,
  label,
  compact = false,
}: {
  href: string;
  fileName: string;
  label?: string;
  compact?: boolean;
}) {
  return (
    <a
      href={href}
      download={fileName}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-zinc-900 font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100 ${
        compact
          ? "px-2.5 py-1.5 text-[11px]"
          : "px-3 py-2 text-[12px]"
      }`}
    >
      <DownloadIcon />
      <span className="truncate">{label ?? fileName}</span>
    </a>
  );
}

function LogosSection({ content }: { content: LogosContent }) {
  return (
    <>
      <Intro text={content.intro} />
      {content.logos.length === 0 ? (
        <p className="mt-8 text-[13px] text-zinc-500">No logos yet.</p>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {content.logos.map((logo) => {
            const preview = logo.files[0]?.url;
            return (
              <div
                key={logo.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-sm"
              >
                <div
                  className="flex h-44 items-center justify-center px-6"
                  style={{
                    backgroundColor:
                      logo.background === "DARK" ? "#101010" : "#F5EFE6",
                  }}
                >
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={preview}
                      alt={logo.name}
                      className="max-h-20 w-auto max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-[11px] text-zinc-500">
                      No preview file
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-medium">{logo.name}</h3>
                    <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-500">
                      {logo.background === "DARK" ? "On dark" : "On light"}
                    </span>
                  </div>
                  {logo.description ? (
                    <p className="mt-1.5 text-[12px] leading-snug text-zinc-500">
                      {logo.description}
                    </p>
                  ) : null}
                  {logo.files.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {logo.files.map((file) => (
                        <FileDownloadLink
                          key={file.id}
                          href={file.url}
                          fileName={file.fileName}
                          label={file.label}
                          compact
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {content.rules && content.rules.length > 0 ? (
        <div className="mt-5 rounded-xl border border-white/10 bg-zinc-900 p-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Logo rules
          </h3>
          <ul className="mt-2.5 space-y-1.5 text-[12.5px] leading-relaxed text-zinc-300">
            {content.rules.map((rule, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}

function ImagesSection({ content }: { content: ImagesContent }) {
  return (
    <>
      <Intro text={content.intro} />
      {content.images.length === 0 ? (
        <p className="mt-8 text-[13px] text-zinc-500">No images yet.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {content.images.map((image) => (
            <figure
              key={image.id}
              className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-sm"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={image.alt ?? image.label}
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="p-4">
                <div className="text-[13.5px] font-medium">{image.label}</div>
                {image.caption ? (
                  <p className="mt-1 text-[12px] leading-snug text-zinc-500">
                    {image.caption}
                  </p>
                ) : null}
                {image.credit ? (
                  <p className="mt-1 text-[11px] text-zinc-500">
                    Credit: {image.credit}
                  </p>
                ) : null}
                <div className="mt-3">
                  <FileDownloadLink
                    href={image.url}
                    fileName={image.fileName}
                    label={`Download ${image.fileName}`}
                    compact
                  />
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}

function TypographySection({
  content,
  onCopy,
}: {
  content: TypographyContent;
  onCopy: (value: string, label?: string) => void;
}) {
  return (
    <>
      <Intro text={content.intro} />
      {content.fonts.length === 0 ? (
        <p className="mt-8 text-[13px] text-zinc-500">No fonts yet.</p>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {content.fonts.map((font) => (
            <div
              key={font.id}
              className="rounded-xl border border-white/10 bg-zinc-900 p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                    {font.role}
                  </div>
                  <h3 className="mt-0.5 text-[18px] font-semibold tracking-tight">
                    {font.name}
                  </h3>
                </div>
                <div
                  className="shrink-0 text-[44px] font-semibold leading-none tracking-tight"
                  style={{ fontFamily: font.fontFamily }}
                >
                  {font.specimen ?? "Aa"}
                </div>
              </div>

              <p
                className="mt-4 truncate text-[22px] font-semibold tracking-tight"
                style={{ fontFamily: font.fontFamily }}
              >
                The quick brown fox
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {font.weights.map((weight) => (
                  <span
                    key={weight}
                    className="rounded-md border border-white/10 bg-zinc-800 px-2 py-0.5 text-[10.5px] text-zinc-500"
                  >
                    {weight}
                  </span>
                ))}
              </div>

              {font.usage ? (
                <p className="mt-3 text-[12px] leading-snug text-zinc-500">
                  {font.usage}
                </p>
              ) : null}
              {font.licenceNote ? (
                <p className="mt-1.5 text-[11px] text-zinc-500">
                  {font.licenceNote}
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onCopy(font.fontFamily, font.name)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
                >
                  <CopyIcon />
                  Copy font stack
                </button>
                {font.files.map((file) => (
                  <FileDownloadLink
                    key={file.id}
                    href={file.url}
                    fileName={file.fileName}
                    label={file.label}
                    compact
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {content.styles && content.styles.length > 0 ? (
        <div className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-zinc-900">
          <table className="w-full min-w-[520px] text-left text-[12.5px]">
            <thead className="border-b border-white/10 bg-zinc-800 text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Style</th>
                <th className="px-4 py-2.5 font-medium">Font</th>
                <th className="px-4 py-2.5 font-medium">Size</th>
                <th className="px-4 py-2.5 font-medium">Weight</th>
                <th className="px-4 py-2.5 font-medium">Line height</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {content.styles.map((style) => {
                const font = content.fonts.find((f) => f.id === style.fontId);
                return (
                  <tr key={style.name}>
                    <td className="px-4 py-2.5 font-medium">{style.name}</td>
                    <td className="px-4 py-2.5 text-zinc-500">
                      {font?.name ?? "—"}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500">{style.size}</td>
                    <td className="px-4 py-2.5 text-zinc-500">{style.weight}</td>
                    <td className="px-4 py-2.5 text-zinc-500">
                      {style.lineHeight}
                      {style.letterSpacing
                        ? ` · ${style.letterSpacing}`
                        : ""}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}

function ResourcesSection({ content }: { content: ResourcesContent }) {
  return (
    <>
      <Intro text={content.intro} />
      {content.resources.length === 0 ? (
        <p className="mt-8 text-[13px] text-zinc-500">No resources yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
          {content.resources.map((resource) => (
            <li
              key={resource.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium">
                  {resource.label}
                </div>
                {resource.description ? (
                  <p className="mt-0.5 text-[12px] text-zinc-500">
                    {resource.description}
                  </p>
                ) : null}
                <p className="mt-1 font-mono text-[10.5px] text-zinc-500">
                  {resource.fileName}
                </p>
              </div>
              <FileDownloadLink
                href={resource.url}
                fileName={resource.fileName}
                label="Download"
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
