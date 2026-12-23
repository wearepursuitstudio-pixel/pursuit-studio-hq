"use client";

import { useRef, useState } from "react";
import { BRAND_OBJECT_SVGS, type BrandHubData } from "@/lib/brand-hub";

function XMark({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="currentColor">
      <rect x="2" y="2" width="28" height="28" rx="6" fill="currentColor" fillOpacity="0.08" />
      <path d="M7 7h6.5l2.5 6.5L18.5 7H25l-5 9 5 9h-6.5L16 18.5 13.5 25H7l5-9-5-9z" />
    </svg>
  );
}

export function BrandHubViewer({
  brandName,
  data,
  updatedLabel,
}: {
  brandName: string;
  data: BrandHubData;
  updatedLabel: string;
}) {
  const [typeFamily, setTypeFamily] = useState<"display" | "sans">(
    data.typography.family === "sans" ? "sans" : "display",
  );
  const [typeSize, setTypeSize] = useState(data.typography.size ?? 36);
  const [typeSample, setTypeSample] = useState(data.typography.sample);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function notify(message: string) {
    setToastMsg(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2100);
  }

  const accent = data.accent || "#B4F000";
  const heroBg = data.heroBg || "#05080F";

  function jumpToSection(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function copyRawText(text: string, msg: string) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    notify(msg);
  }

  function downloadTextFile(filename: string, content: string) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
    notify(`Downloaded ${filename}`);
  }

  function downloadLogoSVG(kind: "wordmark-dark" | "wordmark-light" | "symbol") {
    const svg =
      kind === "symbol"
        ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#05080F" d="M7 7h6.5l2.5 6.5L18.5 7H25l-5 9 5 9h-6.5L16 18.5 13.5 25H7l5-9-5-9z"/></svg>'
        : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 48"><text x="10" y="34" font-family="sans-serif" font-weight="800" font-size="30" fill="${kind === "wordmark-dark" ? "#05080F" : "#FFFFFF"}">${data.brandName}</text></svg>`;
    downloadTextFile(`bloom-${kind}.svg`, svg);
  }

  function copyLogoSVG(kind: string) {
    copyRawText(`<svg><!-- bloom-${kind} --></svg>`, "SVG copied");
  }

  const navGroups: { num: string; label: string }[][] = [
    [
      { num: "01", label: "Strategy" },
      { num: "02", label: "Gallery" },
    ],
    [
      { num: "03", label: "Logo" },
      { num: "04", label: "Typography" },
      { num: "05", label: "Colour" },
      { num: "06", label: "Photography" },
      { num: "07", label: "Layout" },
    ],
    [{ num: "08", label: `${brandName} Objects` }],
    [{ num: "09", label: "Resources" }],
  ];

  const contents = [
    { id: "sec-01", num: "01", label: "Strategy" },
    { id: "sec-03", num: "03", label: "Logo" },
    { id: "sec-04", num: "04", label: "Typography" },
    { id: "sec-05", num: "05", label: "Colour" },
    { id: "sec-08", num: "08", label: `${brandName} Objects` },
    { id: "sec-09", num: "09", label: "Resources" },
  ];

  return (
    <div
      id="brand-hub-root"
      className="flex-1 flex overflow-hidden relative"
      style={{ backgroundColor: "var(--hub-canvas-bg)", color: "var(--hub-text)" }}
    >
      <nav
        id="hub-sidebar"
        className="hidden md:flex w-[220px] shrink-0 flex-col border-r overflow-y-auto hub-scroll"
        style={{ backgroundColor: "var(--hub-sidebar-bg)", borderColor: "var(--hub-border)" }}
      >
        <div className="px-5 pt-6 pb-4">
          <button
            onClick={() => jumpToSection("sec-cover")}
            className="flex items-center gap-2.5"
            style={{ color: "var(--hub-text)" }}
          >
            <XMark className="w-6 h-6 shrink-0" />
            <span className="font-extended font-bold text-[19px] tracking-[0.06em]">
              {brandName}
            </span>
          </button>
        </div>
        <div className="border-t mx-5" style={{ borderColor: "var(--hub-border)" }} />
        <div className="px-5 py-4 text-[12px] leading-relaxed">
          <div className="font-semibold" style={{ color: "var(--hub-text)" }}>
            Brand Hub
          </div>
          <div style={{ color: "var(--hub-muted)" }}>{updatedLabel}</div>
        </div>
        <div className="border-t mx-5" style={{ borderColor: "var(--hub-border)" }} />
        <div id="hub-nav-links" className="py-3 text-[13px] flex-1">
          {navGroups.map((group, gi) => (
            <div key={gi}>
              {gi > 0 ? (
                <div className="border-t mx-5 my-1" style={{ borderColor: "var(--hub-border)" }} />
              ) : null}
              <div className="px-3 space-y-0.5 py-3">
                {group.map((item) => (
                  <button
                    key={item.num}
                    onClick={() => jumpToSection(`sec-${item.num}`)}
                    className="hub-nav-item w-full flex items-center gap-3 px-2.5 py-1.5 rounded-[7px] text-left hover:bg-black/5"
                  >
                    <span className="text-[11px] font-mono opacity-60">{item.num}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </nav>

      <main
        id="hub-canvas"
        className="flex-1 overflow-y-auto hub-scroll scroll-smooth relative select-text"
      >
        <section
          id="sec-cover"
          className="hero-grid w-full min-h-[360px] flex flex-col items-center justify-center px-8 py-20 relative overflow-hidden"
          style={{ backgroundColor: heroBg }}
        >
          <div
            className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full opacity-15 blur-3xl"
            style={{ backgroundColor: accent }}
          />
          <div className="max-w-3xl w-full text-left z-10">
            <h1 className="font-extended font-bold text-[44px] sm:text-[64px] leading-[1.02] tracking-[0.06em]">
              <span className="block text-white">{brandName}</span>
              <span className="block text-[#8E95A2] mt-1">{data.brandBookLabel}</span>
            </h1>
            <p className="mt-6 text-[13px] text-[#8E95A2] tracking-wide uppercase font-medium">
              {data.versionLine}
            </p>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-6 sm:px-12 py-14 space-y-20">
          <section id="sec-welcome" className="scroll-mt-8">
            <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-tight leading-snug mb-4">
              {data.welcome}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
              {contents.map((c) => (
                <button
                  key={c.id}
                  onClick={() => jumpToSection(c.id)}
                  className="p-4 rounded-xl border text-left hover:border-slate-400 transition-colors"
                  style={{ backgroundColor: "var(--hub-card-bg)", borderColor: "var(--hub-border)" }}
                >
                  <span className="text-[11px] font-mono block mb-1" style={{ color: "var(--hub-muted)" }}>
                    {c.num}
                  </span>
                  <span className="text-[14px] font-semibold">{c.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section
            id="sec-01"
            className="scroll-mt-8 pt-8 border-t"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: accent, color: "#05080F" }}
              >
                01
              </span>
              <h3 className="text-[24px] font-bold">Strategy</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "Purpose", text: data.purpose, copy: "Purpose copied" },
                { label: "Vision", text: data.vision, copy: "Vision copied" },
              ].map((card) => (
                <div
                  key={card.label}
                  className="p-5 rounded-xl border"
                  style={{ backgroundColor: "var(--hub-card-bg)", borderColor: "var(--hub-border)" }}
                >
                  <div
                    className="text-[11px] font-semibold uppercase mb-2"
                    style={{ color: "var(--hub-muted)" }}
                  >
                    {card.label}
                  </div>
                  <p className="text-[15px] font-medium">{card.text}</p>
                  <button
                    onClick={() => copyRawText(card.text, card.copy)}
                    className="mt-4 text-[11.5px] font-semibold px-2.5 py-1 rounded-md border hover:opacity-80"
                    style={{ borderColor: "var(--hub-border)" }}
                  >
                    Copy text
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section
            id="sec-02"
            className="scroll-mt-8 pt-8 border-t"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: accent, color: "#05080F" }}
              >
                02
              </span>
              <h3 className="text-[24px] font-bold">Gallery</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.gallery.map((g, i) => (
                <div
                  key={i}
                  className={`h-48 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden ${
                    g.theme === "accent" ? "font-extended" : ""
                  }`}
                  style={
                    g.theme === "accent"
                      ? { backgroundColor: accent, color: "#05080F" }
                      : { backgroundColor: "#05080F" }
                  }
                >
                  {g.theme !== "accent" ? (
                    <div
                      className="absolute -right-8 -top-8 w-36 h-36 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                  ) : null}
                  <span
                    className={`text-[11px] font-mono uppercase relative z-10 ${
                      g.theme === "accent" ? "font-bold opacity-70" : "text-white/60"
                    }`}
                  >
                    {g.tag}
                  </span>
                  <div
                    className={`font-extended text-white relative z-10 ${
                      g.theme === "accent"
                        ? "font-extrabold text-[28px]"
                        : "font-bold text-[24px]"
                    }`}
                    style={g.theme === "accent" ? { color: "#05080F" } : undefined}
                  >
                    {g.text}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            id="sec-03"
            className="scroll-mt-8 pt-8 border-t"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: accent, color: "#05080F" }}
              >
                03
              </span>
              <h3 className="text-[24px] font-bold">Logo</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                className="rounded-xl border overflow-hidden"
                style={{ borderColor: "var(--hub-border)" }}
              >
                <div className="h-32 bg-white flex items-center justify-center">
                  <span className="font-extended font-bold text-[22px] text-[#05080F]">
                    {brandName}
                  </span>
                </div>
                <div className="p-3 flex gap-1.5" style={{ backgroundColor: "var(--hub-card-bg)" }}>
                  <button
                    onClick={() => downloadLogoSVG("wordmark-dark")}
                    className="flex-1 text-[11px] font-semibold py-1.5 rounded bg-[#05080F] text-white"
                  >
                    SVG
                  </button>
                  <button
                    onClick={() => copyLogoSVG("wordmark-dark")}
                    className="px-2.5 text-[11px] rounded border"
                    style={{ borderColor: "var(--hub-border)" }}
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div
                className="rounded-xl border overflow-hidden"
                style={{ borderColor: "var(--hub-border)" }}
              >
                <div className="h-32 bg-[#05080F] flex items-center justify-center">
                  <span className="font-extended font-bold text-[22px] text-white">
                    {brandName}
                  </span>
                </div>
                <div className="p-3 flex gap-1.5" style={{ backgroundColor: "var(--hub-card-bg)" }}>
                  <button
                    onClick={() => downloadLogoSVG("wordmark-light")}
                    className="flex-1 text-[11px] font-semibold py-1.5 rounded bg-[#05080F] text-white"
                  >
                    SVG
                  </button>
                  <button
                    onClick={() => copyLogoSVG("wordmark-light")}
                    className="px-2.5 text-[11px] rounded border"
                    style={{ borderColor: "var(--hub-border)" }}
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div
                className="rounded-xl border overflow-hidden"
                style={{ borderColor: "var(--hub-border)" }}
              >
                <div
                  className="h-32 flex items-center justify-center"
                  style={{ backgroundColor: accent }}
                >
                  <svg className="w-11 h-11 text-[#05080F]" viewBox="0 0 32 32" fill="currentColor">
                    <path d="M7 7h6.5l2.5 6.5L18.5 7H25l-5 9 5 9h-6.5L16 18.5 13.5 25H7l5-9-5-9z" />
                  </svg>
                </div>
                <div className="p-3 flex gap-1.5" style={{ backgroundColor: "var(--hub-card-bg)" }}>
                  <button
                    onClick={() => downloadLogoSVG("symbol")}
                    className="flex-1 text-[11px] font-semibold py-1.5 rounded bg-[#05080F] text-white"
                  >
                    SVG
                  </button>
                  <button
                    onClick={() => copyLogoSVG("symbol")}
                    className="px-2.5 text-[11px] rounded border"
                    style={{ borderColor: "var(--hub-border)" }}
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section
            id="sec-04"
            className="scroll-mt-8 pt-8 border-t"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <span
                  className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                  style={{ backgroundColor: accent, color: "#05080F" }}
                >
                  04
                </span>
                <h3 className="text-[24px] font-bold">Typography</h3>
              </div>
              <button
                onClick={() =>
                  downloadTextFile("bloom-font-spec.txt", "Bloom Typography Spec: Syne + Inter")
                }
                className="text-[12px] font-semibold px-3 py-1.5 rounded-lg bg-[#05080F] text-white"
              >
                Download Pack
              </button>
            </div>
            <div
              className="rounded-xl border p-5"
              style={{ backgroundColor: "var(--hub-card-bg)", borderColor: "var(--hub-border)" }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b"
                style={{ borderColor: "var(--hub-border)" }}
              >
                <div className="flex gap-2">
                  <button
                    onClick={() => setTypeFamily("display")}
                    className={`px-2.5 py-1 rounded text-[12px] ${
                      typeFamily === "display"
                        ? "font-semibold bg-[#05080F] text-white"
                        : "font-medium border"
                    }`}
                    style={typeFamily !== "display" ? { borderColor: "var(--hub-border)" } : undefined}
                  >
                    Syne
                  </button>
                  <button
                    onClick={() => setTypeFamily("sans")}
                    className={`px-2.5 py-1 rounded text-[12px] ${
                      typeFamily === "sans"
                        ? "font-semibold bg-[#05080F] text-white"
                        : "font-medium border"
                    }`}
                    style={typeFamily !== "sans" ? { borderColor: "var(--hub-border)" } : undefined}
                  >
                    Inter
                  </button>
                </div>
                <div className="flex items-center gap-2 text-[12px]">
                  <input
                    type="range"
                    min={16}
                    max={68}
                    value={typeSize}
                    onChange={(e) => setTypeSize(Number(e.target.value))}
                    className="w-24 accent-[#05080F]"
                  />
                  <span className="font-mono">{typeSize}px</span>
                </div>
              </div>
              <textarea
                rows={2}
                value={typeSample}
                onChange={(e) => setTypeSample(e.target.value)}
                className={`w-full bg-transparent outline-none resize-none ${
                  typeFamily === "display" ? "font-display font-bold" : "font-sans font-semibold"
                }`}
                style={{ fontSize: typeSize }}
              />
            </div>
          </section>

          <section
            id="sec-05"
            className="scroll-mt-8 pt-8 border-t"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: accent, color: "#05080F" }}
              >
                05
              </span>
              <h3 className="text-[24px] font-bold">Colour</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.colors.map((c) => (
                <button
                  key={c.hex + c.name}
                  onClick={() => copyRawText(c.hex, `Copied ${c.hex}`)}
                  className="text-left rounded-xl border overflow-hidden hover:opacity-90 transition-opacity"
                  style={{ borderColor: "var(--hub-border)", backgroundColor: "var(--hub-card-bg)" }}
                >
                  <div className="h-24 w-full" style={{ backgroundColor: c.hex }} />
                  <div className="p-3">
                    <div className="text-[13px] font-semibold" style={{ color: "var(--hub-text)" }}>
                      {c.name}
                    </div>
                    <div className="text-[11px] font-mono mt-0.5" style={{ color: "var(--hub-muted)" }}>
                      {c.hex} · {c.role}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section
            id="sec-06"
            className="scroll-mt-8 pt-8 border-t"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: accent, color: "#05080F" }}
              >
                06
              </span>
              <h3 className="text-[24px] font-bold">Photography</h3>
            </div>
            <p className="text-[14px]" style={{ color: "var(--hub-muted)" }}>
              {data.photography}
            </p>
          </section>

          <section
            id="sec-07"
            className="scroll-mt-8 pt-8 border-t"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: accent, color: "#05080F" }}
              >
                07
              </span>
              <h3 className="text-[24px] font-bold">Layout</h3>
            </div>
            <div className="grid grid-cols-12 gap-1.5">
              <div className="col-span-4 h-9 rounded bg-slate-300/70" />
              <div className="col-span-4 h-9 rounded bg-slate-300/70" />
              <div className="col-span-4 h-9 rounded bg-slate-300/70" />
            </div>
          </section>

          <section
            id="sec-08"
            className="scroll-mt-8 pt-8 border-t"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: accent, color: "#05080F" }}
              >
                08
              </span>
              <h3 className="text-[24px] font-bold">{brandName} Objects</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {data.objects.map((name) => (
                <button
                  key={name}
                  onClick={() => notify(`Copied ${name}`)}
                  className="p-6 rounded-xl border flex flex-col items-center justify-center gap-3 hover:opacity-80 transition-opacity"
                  style={{
                    backgroundColor: "var(--hub-card-bg)",
                    borderColor: "var(--hub-border)",
                    color: "var(--hub-text)",
                  }}
                >
                  <span
                    dangerouslySetInnerHTML={{
                      __html: BRAND_OBJECT_SVGS[name] ?? BRAND_OBJECT_SVGS["Starburst Mark"],
                    }}
                  />
                  <span className="text-[12px] font-medium">{name}</span>
                </button>
              ))}
            </div>
          </section>

          <section
            id="sec-09"
            className="scroll-mt-8 pt-8 border-t pb-12"
            style={{ borderColor: "var(--hub-border)" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded"
                style={{ backgroundColor: accent, color: "#05080F" }}
              >
                09
              </span>
              <h3 className="text-[24px] font-bold">Resources</h3>
            </div>
            <div
              className="rounded-xl border divide-y text-[13px]"
              style={{ borderColor: "var(--hub-border)" }}
            >
              {data.resources.map((r) => (
                <div
                  key={r.label}
                  className="flex items-center justify-between px-4 py-3"
                  style={{ borderColor: "var(--hub-border)" }}
                >
                  <span>{r.label}</span>
                  <button
                    onClick={() =>
                      r.action === "logo"
                        ? downloadLogoSVG("wordmark-dark")
                        : downloadTextFile("bloom-guidelines.txt", "Bloom Brand Guidelines v2.4")
                    }
                    className="px-3 py-1 rounded bg-[#05080F] text-white text-[12px]"
                  >
                    Download
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <div
        className={`pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] transition-all duration-200 ${
          toastMsg ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <div className="bg-[#1b1b1f] border border-[#323238] text-white text-[12px] font-medium px-4 py-2 rounded-full shadow-2xl flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
          <span>{toastMsg ?? "Saved"}</span>
        </div>
      </div>
    </div>
  );
}
