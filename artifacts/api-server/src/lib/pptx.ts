import PptxGenJS from "pptxgenjs";
import type { TemplateDef } from "./templates";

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

export async function buildPptx(input: PptxBuildInput): Promise<Buffer> {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 inches
  pres.title = input.title;
  pres.author = "SlideSmith";
  pres.company = "SlideSmith";
  pres.subject = input.topic;

  const t = input.template;

  for (const slide of input.slides) {
    addSlide(pres, slide, t);
  }

  const data = (await pres.write({ outputType: "nodebuffer" })) as Buffer;
  return data;
}

function addSlide(pres: PptxGenJS, slide: PptxSlideInput, t: TemplateDef) {
  const s = pres.addSlide();
  s.background = { color: t.backgroundColor };
  if (slide.notes) s.addNotes(slide.notes);

  switch (slide.layout) {
    case "title":
      renderTitle(s, slide, t);
      break;
    case "section":
      renderSection(s, slide, t);
      break;
    case "bullets":
      renderBullets(s, slide, t);
      break;
    case "two-column":
      renderTwoColumn(s, slide, t);
      break;
    case "quote":
      renderQuote(s, slide, t);
      break;
    case "conclusion":
      renderConclusion(s, slide, t);
      break;
    case "content":
    default:
      renderContent(s, slide, t);
      break;
  }
}

function renderTitle(s: PptxGenJS.Slide, slide: PptxSlideInput, t: TemplateDef) {
  // Accent block
  s.addShape("rect", {
    x: 0,
    y: 3.0,
    w: 0.6,
    h: 1.5,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addText(slide.title, {
    x: 0.9,
    y: 2.7,
    w: 11.5,
    h: 1.6,
    fontFace: t.fontHeading,
    fontSize: 54,
    bold: true,
    color: t.textColor,
    valign: "middle",
  });
  if (slide.subtitle) {
    s.addText(slide.subtitle, {
      x: 0.9,
      y: 4.4,
      w: 11.5,
      h: 0.8,
      fontFace: t.fontBody,
      fontSize: 22,
      color: t.textColor,
      transparency: 30,
      valign: "top",
    });
  }
  // Footer brand
  s.addText("SlideSmith", {
    x: 0.5,
    y: 6.9,
    w: 5,
    h: 0.4,
    fontFace: t.fontBody,
    fontSize: 10,
    color: t.accentColor,
    bold: true,
  });
}

function renderSection(s: PptxGenJS.Slide, slide: PptxSlideInput, t: TemplateDef) {
  s.background = { color: t.primaryColor };
  s.addShape("rect", {
    x: 0,
    y: 3.5,
    w: 13.333,
    h: 0.05,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addText(slide.title, {
    x: 0.5,
    y: 2.6,
    w: 12.3,
    h: 1.0,
    fontFace: t.fontHeading,
    fontSize: 44,
    bold: true,
    color: contrastText(t.primaryColor),
    align: "left",
    valign: "bottom",
  });
  if (slide.subtitle) {
    s.addText(slide.subtitle, {
      x: 0.5,
      y: 3.7,
      w: 12.3,
      h: 0.7,
      fontFace: t.fontBody,
      fontSize: 18,
      color: contrastText(t.primaryColor),
      transparency: 25,
    });
  }
}

function renderHeader(s: PptxGenJS.Slide, slide: PptxSlideInput, t: TemplateDef) {
  s.addShape("rect", {
    x: 0.5,
    y: 0.45,
    w: 0.45,
    h: 0.08,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addText(slide.title, {
    x: 0.5,
    y: 0.6,
    w: 12.3,
    h: 0.9,
    fontFace: t.fontHeading,
    fontSize: 30,
    bold: true,
    color: t.primaryColor,
  });
}

function renderContent(s: PptxGenJS.Slide, slide: PptxSlideInput, t: TemplateDef) {
  renderHeader(s, slide, t);
  if (slide.body) {
    s.addText(slide.body, {
      x: 0.5,
      y: 1.9,
      w: 12.3,
      h: 4.6,
      fontFace: t.fontBody,
      fontSize: 20,
      color: t.textColor,
      valign: "top",
      paraSpaceAfter: 8,
    });
  }
  footer(s, t);
}

function renderBullets(s: PptxGenJS.Slide, slide: PptxSlideInput, t: TemplateDef) {
  renderHeader(s, slide, t);
  const bullets = slide.bullets ?? [];
  s.addText(
    bullets.map((b) => ({
      text: b,
      options: { bullet: { code: "25CF" }, color: t.textColor },
    })),
    {
      x: 0.5,
      y: 1.9,
      w: 12.3,
      h: 4.6,
      fontFace: t.fontBody,
      fontSize: 20,
      color: t.textColor,
      valign: "top",
      paraSpaceAfter: 10,
    },
  );
  footer(s, t);
}

function renderTwoColumn(s: PptxGenJS.Slide, slide: PptxSlideInput, t: TemplateDef) {
  renderHeader(s, slide, t);
  const bullets = slide.bullets ?? [];
  const mid = Math.ceil(bullets.length / 2);
  const left = bullets.slice(0, mid);
  const right = bullets.slice(mid);
  const colWidth = 5.85;

  s.addText(
    left.map((b) => ({
      text: b,
      options: { bullet: { code: "25CF" }, color: t.textColor },
    })),
    {
      x: 0.5,
      y: 1.9,
      w: colWidth,
      h: 4.6,
      fontFace: t.fontBody,
      fontSize: 18,
      color: t.textColor,
      valign: "top",
      paraSpaceAfter: 10,
    },
  );
  s.addShape("rect", {
    x: 6.55,
    y: 2.0,
    w: 0.02,
    h: 4.4,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addText(
    right.map((b) => ({
      text: b,
      options: { bullet: { code: "25CF" }, color: t.textColor },
    })),
    {
      x: 6.95,
      y: 1.9,
      w: colWidth,
      h: 4.6,
      fontFace: t.fontBody,
      fontSize: 18,
      color: t.textColor,
      valign: "top",
      paraSpaceAfter: 10,
    },
  );
  footer(s, t);
}

function renderQuote(s: PptxGenJS.Slide, slide: PptxSlideInput, t: TemplateDef) {
  s.addText("\u201C", {
    x: 0.5,
    y: 1.0,
    w: 2,
    h: 2,
    fontFace: t.fontHeading,
    fontSize: 140,
    color: t.accentColor,
    bold: true,
  });
  s.addText(slide.body ?? slide.title, {
    x: 1.5,
    y: 2.0,
    w: 10.3,
    h: 3.0,
    fontFace: t.fontHeading,
    fontSize: 30,
    italic: true,
    color: t.textColor,
    valign: "middle",
    align: "left",
  });
  if (slide.subtitle) {
    s.addText(`— ${slide.subtitle}`, {
      x: 1.5,
      y: 5.2,
      w: 10.3,
      h: 0.6,
      fontFace: t.fontBody,
      fontSize: 16,
      color: t.accentColor,
      bold: true,
    });
  }
  footer(s, t);
}

function renderConclusion(s: PptxGenJS.Slide, slide: PptxSlideInput, t: TemplateDef) {
  s.background = { color: t.primaryColor };
  s.addShape("rect", {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.4,
    fill: { color: t.accentColor },
    line: { color: t.accentColor },
  });
  s.addText(slide.title, {
    x: 0.6,
    y: 1.0,
    w: 12.1,
    h: 1.4,
    fontFace: t.fontHeading,
    fontSize: 44,
    bold: true,
    color: contrastText(t.primaryColor),
  });
  const bullets = slide.bullets ?? (slide.body ? [slide.body] : []);
  if (bullets.length > 0) {
    s.addText(
      bullets.map((b) => ({
        text: b,
        options: { bullet: { code: "25CF" }, color: contrastText(t.primaryColor) },
      })),
      {
        x: 0.6,
        y: 2.6,
        w: 12.1,
        h: 4.0,
        fontFace: t.fontBody,
        fontSize: 22,
        color: contrastText(t.primaryColor),
        paraSpaceAfter: 12,
      },
    );
  } else if (slide.body) {
    s.addText(slide.body, {
      x: 0.6,
      y: 2.6,
      w: 12.1,
      h: 4.0,
      fontFace: t.fontBody,
      fontSize: 22,
      color: contrastText(t.primaryColor),
    });
  }
  s.addText("Thank you", {
    x: 0.6,
    y: 6.7,
    w: 12.1,
    h: 0.5,
    fontFace: t.fontBody,
    fontSize: 14,
    color: t.accentColor,
    bold: true,
  });
}

function footer(s: PptxGenJS.Slide, t: TemplateDef) {
  s.addText("SlideSmith", {
    x: 0.5,
    y: 6.9,
    w: 6,
    h: 0.4,
    fontFace: t.fontBody,
    fontSize: 9,
    color: t.accentColor,
    bold: true,
  });
}

function contrastText(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "FFFFFF";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "111111" : "FFFFFF";
}
