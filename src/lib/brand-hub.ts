export type BrandHubStatus = "DRAFT" | "PUBLISHED";

export type BrandSectionKind =
  | "COLOURS"
  | "LOGOS"
  | "IMAGES"
  | "TYPOGRAPHY"
  | "RESOURCES";

export type BrandFile = {
  id: string;
  label: string;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes?: number;
};

export type Colour = {
  id: string;
  name: string;
  hex: string;
  rgb?: string;
  cmyk?: string;
  usage?: string;
};

export type ColoursContent = {
  intro?: string;
  colours: Colour[];
};

export type Logo = {
  id: string;
  name: string;
  description?: string;
  background: "LIGHT" | "DARK";
  files: BrandFile[];
};

export type LogosContent = {
  intro?: string;
  logos: Logo[];
  rules?: string[];
};

export type BrandImage = BrandFile & {
  alt?: string;
  caption?: string;
  credit?: string;
};

export type ImagesContent = {
  intro?: string;
  images: BrandImage[];
};

export type BrandFont = {
  id: string;
  name: string;
  role: string;
  weights: string[];
  fontFamily: string;
  specimen?: string;
  usage?: string;
  licenceNote?: string;
  files: BrandFile[];
};

export type TypeStyle = {
  name: string;
  fontId: string;
  size: string;
  weight: string;
  lineHeight: string;
  letterSpacing?: string;
};

export type TypographyContent = {
  intro?: string;
  fonts: BrandFont[];
  styles?: TypeStyle[];
};

export type Resource = BrandFile & {
  description?: string;
};

export type ResourcesContent = {
  intro?: string;
  resources: Resource[];
};

export type BrandSectionContentMap = {
  COLOURS: ColoursContent;
  LOGOS: LogosContent;
  IMAGES: ImagesContent;
  TYPOGRAPHY: TypographyContent;
  RESOURCES: ResourcesContent;
};

export type BrandSectionContent =
  BrandSectionContentMap[BrandSectionKind];

export const SECTION_META: Record<
  BrandSectionKind,
  { label: string; anchor: string }
> = {
  COLOURS: { label: "Colour", anchor: "colours" },
  LOGOS: { label: "Logo", anchor: "logos" },
  IMAGES: { label: "Images", anchor: "images" },
  TYPOGRAPHY: { label: "Typography", anchor: "typography" },
  RESOURCES: { label: "Resources", anchor: "resources" },
};

export const SECTION_KINDS: BrandSectionKind[] = [
  "COLOURS",
  "LOGOS",
  "IMAGES",
  "TYPOGRAPHY",
  "RESOURCES",
];

function list<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function text(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

/** Parse a stored section JSON string into a safe, typed shape. */
export function parseBrandContent(
  kind: BrandSectionKind,
  raw: string,
): BrandSectionContent {
  let data: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(raw || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      data = parsed as Record<string, unknown>;
    }
  } catch {
    // keep empty object
  }

  switch (kind) {
    case "COLOURS":
      return {
        intro: text(data.intro),
        colours: list<Colour>(data.colours),
      } satisfies ColoursContent;
    case "LOGOS":
      return {
        intro: text(data.intro),
        logos: list<Logo>(data.logos),
        rules: list<string>(data.rules),
      } satisfies LogosContent;
    case "IMAGES":
      return {
        intro: text(data.intro),
        images: list<BrandImage>(data.images),
      } satisfies ImagesContent;
    case "TYPOGRAPHY":
      return {
        intro: text(data.intro),
        fonts: list<BrandFont>(data.fonts),
        styles: list<TypeStyle>(data.styles),
      } satisfies TypographyContent;
    case "RESOURCES":
      return {
        intro: text(data.intro),
        resources: list<Resource>(data.resources),
      } satisfies ResourcesContent;
  }
}
