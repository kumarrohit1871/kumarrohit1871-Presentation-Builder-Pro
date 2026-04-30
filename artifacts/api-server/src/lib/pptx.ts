import { createRequire } from "node:module";
import type PptxGenJSType from "pptxgenjs";
import type { TemplateDef } from "./templates";

const require = createRequire(import.meta.url);
// pptxgenjs ships a CJS bundle that assigns `module.exports = PptxGenJS`,
// which both bundlers and tsx struggle to interop. require() always works.
const PptxGenJS = require("pptxgenjs") as typeof PptxGenJSType;

type Slide = InstanceType<typeof PptxGenJSType>["addSlide"] extends () => infer R ? R : never;

export interface PptxSlideInput {
  layout: string;
  title: string;
  subtitle?: string | null;
  bullets?: string[];
  body?: string | null;
  notes?: string | null;
}

export interface PptxBuildInput {
  title: string;
  topic: string;
  template: TemplateDef;
  slides: PptxSlideInput[];
}

const SLIDE_W = 13.333;
const SLIDE_H = 7.5;

export async function buildPptx(input: PptxBuildInput): Promise<Buffer> {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 inches
  pres.title = input.title;
  pres.author = "slidesmith.ai";
  pres.company = "slidesmith.ai";
  pres.subject = input.topic;

  const t = input.template;
  const total = input.slides.length;

  input.slides.forEach((slide, idx) => {
    addSlide(pres, slide, t, idx + 1, total, input.title);
  });

  const data = (await pres.write({ outputType: "nodebuffer" })) as Buffer;
  return data;
}

function addSlide(
  pres: InstanceType<typeof PptxGenJSType>,
  slide: PptxSlideInput,
  t: TemplateDef,
  pageNum: number,
  total: number,
  deckTitle: string,
) {
  const s = pres.addSlide();
  s.background = { color: t.backgroundColor };
  if (slide.notes) s.addNotes(slide.notes);

  switch (slide.layout) {
    case "title":
      renderTitle(s, slide, t);
      break;
    case "section":
      renderSection(s, slide, t, pageNum, total);
      break;
    case "bullets":
      renderBullets(s, slide, t);
      addChrome(s, t, pageNum, total, deckTitle);
      break;
    case "two-column":
      renderTwoColumn(s, slide, t);
      addChrome(s, t, pageNum, total, deckTitle);
      break;
    case "quote":
      renderQuote(s, slide, t);
      addChrome(s, t, pageNum, total, deckTitle);
      break;
    case "conclusion":
      renderConclusion(s, slide, t, pageNum, total);
      break;
    case "content":
    default:
      renderContent(s, slide, t);
      addChrome(s, t, pageNum, total, deckTitle);
      break;
  }
}

/* ---------------- Decorative chrome ---------------- */

function addChrome(
  s: Slide,
  t: TemplateDef,
  pageNum: number,
  total: number,
  deckTitle: string,
) {
  // Top-left brand mark: small filled square + dot
  s.addShape("rect", {
    x: 0.5,
    y: 0.45,
    w: 0.18,
    h: 0.18,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addShape("ellipse", {
    x: 0.74,
    y: 0.49,
    w: 0.1,
    h: 0.1,
    fill: { color: t.primaryColor },
    line: { color: t.primaryColor },
  });
  s.addText("slidesmith.ai", {
    x: 0.92,
    y: 0.42,
    w: 3.0,
    h: 0.3,
    fontFace: t.fontBody,
    fontSize: 10,
    color: t.primaryColor,
    bold: true,
  });

  // Top-right truncated deck title
  const trimmed = deckTitle.length > 60 ? deckTitle.slice(0, 60) + "…" : deckTitle;
  s.addText(trimmed, {
    x: SLIDE_W - 5.5,
    y: 0.42,
    w: 5.0,
    h: 0.3,
    fontFace: t.fontBody,
    fontSize: 10,
    color: t.textColor,
    transparency: 50,
    align: "right",
  });

  // Footer bar with page number on accent
  s.addShape("rect", {
    x: 0,
    y: SLIDE_H - 0.35,
    w: SLIDE_W,
    h: 0.04,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addText(`${pageNum} / ${total}`, {
    x: SLIDE_W - 1.3,
    y: SLIDE_H - 0.32,
    w: 1.0,
    h: 0.3,
    fontFace: t.fontBody,
    fontSize: 9,
    color: t.textColor,
    transparency: 40,
    align: "right",
    bold: true,
  });
}

/* ---------------- Title slide ---------------- */

function renderTitle(s: Slide, slide: PptxSlideInput, t: TemplateDef) {
  // Full-bleed primary band on the right side
  s.addShape("rect", {
    x: SLIDE_W * 0.55,
    y: 0,
    w: SLIDE_W * 0.45,
    h: SLIDE_H,
    fill: { color: t.primaryColor },
    line: { color: t.primaryColor },
  });

  // Decorative concentric circles on the right band
  const cx = SLIDE_W - 1.4;
  const cy = SLIDE_H - 1.4;
  for (let i = 0; i < 4; i++) {
    const d = 0.8 + i * 0.8;
    s.addShape("ellipse", {
      x: cx - d / 2,
      y: cy - d / 2,
      w: d,
      h: d,
      fill: { type: "none" } as Record<string, unknown>,
      line: { color: t.accentColor, width: 1, transparency: 60 - i * 12 },
    });
  }
  // Solid accent dot
  s.addShape("ellipse", {
    x: cx - 0.18,
    y: cy - 0.18,
    w: 0.36,
    h: 0.36,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });

  // Accent vertical bar on the left
  s.addShape("rect", {
    x: 0.6,
    y: 2.6,
    w: 0.12,
    h: 2.0,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });

  // Eyebrow label
  s.addText("PRESENTATION", {
    x: 0.95,
    y: 2.6,
    w: 5.5,
    h: 0.3,
    fontFace: t.fontBody,
    fontSize: 11,
    color: t.accentColor,
    bold: true,
    charSpacing: 6,
  });

  s.addText(slide.title, {
    x: 0.95,
    y: 2.95,
    w: 6.4,
    h: 2.0,
    fontFace: t.fontHeading,
    fontSize: 48,
    bold: true,
    color: t.textColor,
    valign: "top",
  });
  if (slide.subtitle) {
    s.addText(slide.subtitle, {
      x: 0.95,
      y: 5.05,
      w: 6.4,
      h: 1.0,
      fontFace: t.fontBody,
      fontSize: 18,
      color: t.textColor,
      transparency: 30,
      valign: "top",
    });
  }

  // Branded footer
  s.addShape("rect", {
    x: 0.95,
    y: 6.7,
    w: 0.18,
    h: 0.18,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addText("slidesmith.ai", {
    x: 1.2,
    y: 6.65,
    w: 5,
    h: 0.3,
    fontFace: t.fontBody,
    fontSize: 11,
    color: t.primaryColor,
    bold: true,
  });
}

/* ---------------- Section divider ---------------- */

function renderSection(
  s: Slide,
  slide: PptxSlideInput,
  t: TemplateDef,
  pageNum: number,
  total: number,
) {
  s.background = { color: t.primaryColor };
  const fg = contrastText(t.primaryColor);

  // Big number watermark in the corner
  s.addText(String(pageNum).padStart(2, "0"), {
    x: SLIDE_W - 5.5,
    y: -0.5,
    w: 5.5,
    h: 7.5,
    fontFace: t.fontHeading,
    fontSize: 360,
    bold: true,
    color: t.accentColor,
    transparency: 80,
    align: "right",
    valign: "middle",
  });

  // Accent bar
  s.addShape("rect", {
    x: 0.5,
    y: 3.2,
    w: 0.6,
    h: 0.08,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });

  // Eyebrow
  s.addText("SECTION", {
    x: 0.5,
    y: 3.35,
    w: 5,
    h: 0.4,
    fontFace: t.fontBody,
    fontSize: 12,
    color: t.accentColor,
    bold: true,
    charSpacing: 6,
  });

  s.addText(slide.title, {
    x: 0.5,
    y: 3.7,
    w: 9.0,
    h: 1.6,
    fontFace: t.fontHeading,
    fontSize: 50,
    bold: true,
    color: fg,
    valign: "top",
  });

  if (slide.subtitle) {
    s.addText(slide.subtitle, {
      x: 0.5,
      y: 5.4,
      w: 9.0,
      h: 0.8,
      fontFace: t.fontBody,
      fontSize: 18,
      color: fg,
      transparency: 30,
    });
  }

  // Page indicator
  s.addText(`${pageNum} / ${total}`, {
    x: 0.5,
    y: SLIDE_H - 0.6,
    w: 2,
    h: 0.3,
    fontFace: t.fontBody,
    fontSize: 10,
    color: fg,
    transparency: 40,
    bold: true,
  });
}

/* ---------------- Header (used by content/bullets/two-column) ---------------- */

function renderHeader(s: Slide, slide: PptxSlideInput, t: TemplateDef) {
  // Accent square + thin bar
  s.addShape("rect", {
    x: 0.5,
    y: 1.05,
    w: 0.18,
    h: 0.18,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addShape("rect", {
    x: 0.74,
    y: 1.13,
    w: 0.6,
    h: 0.04,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });

  s.addText(slide.title, {
    x: 0.5,
    y: 1.35,
    w: 12.3,
    h: 0.85,
    fontFace: t.fontHeading,
    fontSize: 30,
    bold: true,
    color: t.primaryColor,
    valign: "top",
  });

  if (slide.subtitle) {
    s.addText(slide.subtitle, {
      x: 0.5,
      y: 2.15,
      w: 12.3,
      h: 0.4,
      fontFace: t.fontBody,
      fontSize: 14,
      color: t.textColor,
      transparency: 40,
      italic: true,
    });
  }

  // Underline divider
  s.addShape("rect", {
    x: 0.5,
    y: slide.subtitle ? 2.6 : 2.3,
    w: SLIDE_W - 1.0,
    h: 0.015,
    fill: { color: t.primaryColor },
    line: { color: t.primaryColor },
    transparency: 80,
  } as Record<string, unknown>);
}

/* ---------------- Content body ---------------- */

function renderContent(s: Slide, slide: PptxSlideInput, t: TemplateDef) {
  renderHeader(s, slide, t);

  // Soft decorative panel behind the body
  s.addShape("rect", {
    x: 0.5,
    y: 2.8,
    w: SLIDE_W - 1.0,
    h: 3.8,
    fill: { color: t.primaryColor, transparency: 95 } as Record<string, unknown>,
    line: { color: t.primaryColor, transparency: 90 },
  });

  // Accent corner block
  s.addShape("rect", {
    x: 0.5,
    y: 2.8,
    w: 0.06,
    h: 3.8,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });

  if (slide.body) {
    s.addText(slide.body, {
      x: 0.85,
      y: 3.0,
      w: SLIDE_W - 1.7,
      h: 3.4,
      fontFace: t.fontBody,
      fontSize: 20,
      color: t.textColor,
      valign: "top",
      paraSpaceAfter: 8,
      lineSpacingMultiple: 1.3,
    });
  }
}

/* ---------------- Bulleted list ---------------- */

function renderBullets(s: Slide, slide: PptxSlideInput, t: TemplateDef) {
  renderHeader(s, slide, t);
  const bullets = slide.bullets ?? [];
  const startY = 2.95;
  const rowH = Math.min(0.7, 3.6 / Math.max(bullets.length, 1));

  bullets.forEach((b, i) => {
    const y = startY + i * rowH;
    // Numbered chip
    s.addShape("rect", {
      x: 0.5,
      y: y + 0.05,
      w: 0.55,
      h: rowH - 0.18,
      fill: { color: t.accentColor },
      line: { color: t.accentColor },
    });
    s.addText(String(i + 1).padStart(2, "0"), {
      x: 0.5,
      y: y + 0.05,
      w: 0.55,
      h: rowH - 0.18,
      fontFace: t.fontHeading,
      fontSize: 14,
      color: contrastText(t.accentColor),
      bold: true,
      align: "center",
      valign: "middle",
    });
    // Bullet text
    s.addText(b, {
      x: 1.25,
      y,
      w: SLIDE_W - 1.75,
      h: rowH,
      fontFace: t.fontBody,
      fontSize: 18,
      color: t.textColor,
      valign: "middle",
    });
    // Subtle divider line
    if (i < bullets.length - 1) {
      s.addShape("rect", {
        x: 1.25,
        y: y + rowH - 0.02,
        w: SLIDE_W - 1.75,
        h: 0.01,
        fill: { color: t.primaryColor, transparency: 85 } as Record<string, unknown>,
        line: { color: t.primaryColor, transparency: 85 },
      });
    }
  });
}

/* ---------------- Two-column ---------------- */

function renderTwoColumn(s: Slide, slide: PptxSlideInput, t: TemplateDef) {
  renderHeader(s, slide, t);
  const bullets = slide.bullets ?? [];
  const mid = Math.ceil(bullets.length / 2);
  const cols = [bullets.slice(0, mid), bullets.slice(mid)];

  const colW = (SLIDE_W - 1.0 - 0.4) / 2;
  const startY = 2.95;
  const colH = 3.6;

  cols.forEach((items, ci) => {
    const x = 0.5 + ci * (colW + 0.4);
    // Column background card
    s.addShape("rect", {
      x,
      y: startY,
      w: colW,
      h: colH,
      fill: { color: t.primaryColor, transparency: 95 } as Record<string, unknown>,
      line: { color: t.primaryColor, transparency: 90 },
    });
    // Top accent bar
    s.addShape("rect", {
      x,
      y: startY,
      w: colW,
      h: 0.08,
      fill: { color: t.accentColor },
      line: { color: t.accentColor },
    });
    // Roman numeral header
    s.addText(ci === 0 ? "I" : "II", {
      x: x + 0.2,
      y: startY + 0.2,
      w: 1,
      h: 0.5,
      fontFace: t.fontHeading,
      fontSize: 22,
      color: t.accentColor,
      bold: true,
    });
    // Bullets
    s.addText(
      items.map((b) => ({
        text: b,
        options: { bullet: { code: "25A0" }, color: t.accentColor },
      })),
      {
        x: x + 0.3,
        y: startY + 0.85,
        w: colW - 0.5,
        h: colH - 1.0,
        fontFace: t.fontBody,
        fontSize: 16,
        color: t.textColor,
        valign: "top",
        paraSpaceAfter: 10,
        lineSpacingMultiple: 1.3,
      },
    );
  });
}

/* ---------------- Quote ---------------- */

function renderQuote(s: Slide, slide: PptxSlideInput, t: TemplateDef) {
  // Decorative left band
  s.addShape("rect", {
    x: 0,
    y: 0,
    w: 0.6,
    h: SLIDE_H,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });

  // Faint background quote mark
  s.addText("\u201C", {
    x: 1.0,
    y: 0.5,
    w: 4,
    h: 4,
    fontFace: t.fontHeading,
    fontSize: 280,
    color: t.accentColor,
    transparency: 80,
    bold: true,
    valign: "top",
  });

  s.addText(slide.body ?? slide.title, {
    x: 2.4,
    y: 2.2,
    w: 9.5,
    h: 3.0,
    fontFace: t.fontHeading,
    fontSize: 32,
    italic: true,
    color: t.textColor,
    valign: "middle",
  });

  // Accent rule under the quote
  s.addShape("rect", {
    x: 2.4,
    y: 5.4,
    w: 0.8,
    h: 0.04,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });

  if (slide.subtitle) {
    s.addText(slide.subtitle, {
      x: 2.4,
      y: 5.55,
      w: 9.5,
      h: 0.5,
      fontFace: t.fontBody,
      fontSize: 16,
      color: t.primaryColor,
      bold: true,
    });
  }
}

/* ---------------- Conclusion ---------------- */

function renderConclusion(
  s: Slide,
  slide: PptxSlideInput,
  t: TemplateDef,
  pageNum: number,
  total: number,
) {
  s.background = { color: t.primaryColor };
  const fg = contrastText(t.primaryColor);

  // Top accent strip
  s.addShape("rect", {
    x: 0,
    y: 0,
    w: SLIDE_W,
    h: 0.4,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });

  // Decorative offset rectangles in bottom-right
  for (let i = 0; i < 3; i++) {
    s.addShape("rect", {
      x: SLIDE_W - 2.0 + i * 0.25,
      y: SLIDE_H - 2.0 + i * 0.25,
      w: 1.4,
      h: 1.4,
      fill: { type: "none" } as Record<string, unknown>,
      line: { color: t.accentColor, width: 1, transparency: 50 + i * 15 },
    });
  }

  // Eyebrow
  s.addText("WRAP-UP", {
    x: 0.6,
    y: 1.0,
    w: 5,
    h: 0.4,
    fontFace: t.fontBody,
    fontSize: 12,
    color: t.accentColor,
    bold: true,
    charSpacing: 6,
  });

  s.addText(slide.title, {
    x: 0.6,
    y: 1.4,
    w: 12.1,
    h: 1.4,
    fontFace: t.fontHeading,
    fontSize: 44,
    bold: true,
    color: fg,
  });

  const bullets = slide.bullets ?? (slide.body ? [slide.body] : []);
  if (bullets.length > 0) {
    s.addText(
      bullets.map((b) => ({
        text: b,
        options: { bullet: { code: "25A0" }, color: t.accentColor },
      })),
      {
        x: 0.6,
        y: 3.0,
        w: 11.0,
        h: 3.4,
        fontFace: t.fontBody,
        fontSize: 20,
        color: fg,
        paraSpaceAfter: 12,
        lineSpacingMultiple: 1.4,
      },
    );
  } else if (slide.body) {
    s.addText(slide.body, {
      x: 0.6,
      y: 3.0,
      w: 11.0,
      h: 3.4,
      fontFace: t.fontBody,
      fontSize: 22,
      color: fg,
    });
  }

  // Thank-you brand block
  s.addShape("rect", {
    x: 0.6,
    y: SLIDE_H - 1.0,
    w: 0.18,
    h: 0.18,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addText("Thank you  ·  slidesmith.ai", {
    x: 0.85,
    y: SLIDE_H - 1.05,
    w: 8,
    h: 0.3,
    fontFace: t.fontBody,
    fontSize: 12,
    color: t.accentColor,
    bold: true,
  });

  s.addText(`${pageNum} / ${total}`, {
    x: SLIDE_W - 1.5,
    y: SLIDE_H - 0.6,
    w: 1.0,
    h: 0.3,
    fontFace: t.fontBody,
    fontSize: 9,
    color: fg,
    transparency: 40,
    align: "right",
    bold: true,
  });
}

/* ---------------- Utils ---------------- */

function contrastText(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "FFFFFF";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "111111" : "FFFFFF";
}
