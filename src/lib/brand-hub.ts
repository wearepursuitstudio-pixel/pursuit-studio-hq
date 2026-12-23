export type BrandColor = { name: string; hex: string; role: string };
export type BrandGalleryItem = { tag: string; text: string; theme: string };
export type BrandResource = { label: string; action: string };

export type BrandHubData = {
  brandName: string;
  brandBookLabel: string;
  versionLine: string;
  updatedLabel: string;
  accent: string;
  heroBg: string;
  welcome: string;
  purpose: string;
  vision: string;
  gallery: BrandGalleryItem[];
  typography: { sample: string; family: string; size: number };
  photography: string;
  colors: BrandColor[];
  objects: string[];
  resources: BrandResource[];
};

export const DEFAULT_BRAND_HUB: BrandHubData = {
  brandName: "BLOOM",
  brandBookLabel: "BRAND BOOK",
  versionLine: "Identity Guidelines · v2.4 · December 2026",
  updatedLabel: "Updated: September 2026",
  accent: "#B4F000",
  heroBg: "#05080F",
  welcome:
    "Welcome to the Bloom brand hub. Single source of truth for visual identity, voice, and downloadable assets.",
  purpose:
    "We give ambitious creative teams the clarity, speed, and momentum to launch category-defining brands without friction.",
  vision:
    "A creative ecosystem where strategy, visual systems, and live execution operate from one intelligent canvas.",
  gallery: [
    { tag: "OOH", text: "BUILT TO EXPAND.", theme: "dark" },
    { tag: "Social", text: "BLOOM 2026", theme: "accent" },
  ],
  typography: { sample: "Designed for momentum.", family: "display", size: 36 },
  photography:
    "Crisp directional daylight, natural skin tones, and generous negative space.",
  colors: [
    { name: "Acid Lime", hex: "#B4F000", role: "Primary Accent" },
    { name: "Midnight Navy", hex: "#05080F", role: "Hero Dark" },
    { name: "Slate Mist", hex: "#8E95A2", role: "Muted Text" },
    { name: "Pure White", hex: "#FFFFFF", role: "Canvas Base" },
    { name: "Graphite", hex: "#1E1E24", role: "Surface Dark" },
    { name: "Signal Teal", hex: "#2DD4BF", role: "Secondary" },
  ],
  objects: ["Starburst Mark", "Grid Module", "Orbit Ring", "Arrow Pulse"],
  resources: [
    { label: "Logo Pack (SVG/PNG)", action: "logo" },
    { label: "Brand Guidelines v2.4", action: "guidelines" },
  ],
};

export function normalizeBrandHubData(value: unknown): BrandHubData {
  if (!value || typeof value !== "object") return DEFAULT_BRAND_HUB;
  const v = value as Partial<BrandHubData>;
  return {
    ...DEFAULT_BRAND_HUB,
    ...v,
    typography: { ...DEFAULT_BRAND_HUB.typography, ...(v.typography ?? {}) },
    gallery: Array.isArray(v.gallery) ? v.gallery : DEFAULT_BRAND_HUB.gallery,
    colors: Array.isArray(v.colors) ? v.colors : DEFAULT_BRAND_HUB.colors,
    objects: Array.isArray(v.objects) ? v.objects : DEFAULT_BRAND_HUB.objects,
    resources: Array.isArray(v.resources) ? v.resources : DEFAULT_BRAND_HUB.resources,
  };
}

export const BRAND_OBJECT_SVGS: Record<string, string> = {
  "Starburst Mark":
    '<svg class="w-10 h-10" viewBox="0 0 32 32" fill="currentColor"><path d="M7 7h6.5l2.5 6.5L18.5 7H25l-5 9 5 9h-6.5L16 18.5 13.5 25H7l5-9-5-9z"/></svg>',
  "Grid Module":
    '<svg class="w-10 h-10" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="5" y="5" width="9" height="9" rx="2"/><rect x="18" y="5" width="9" height="9" rx="2"/><rect x="5" y="18" width="9" height="9" rx="2"/><rect x="18" y="18" width="9" height="9" rx="2"/></svg>',
  "Orbit Ring":
    '<svg class="w-10 h-10" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="3.5" fill="currentColor"/></svg>',
  "Arrow Pulse":
    '<svg class="w-10 h-10" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 25L25 7M25 7H12M25 7v13"/></svg>',
};
