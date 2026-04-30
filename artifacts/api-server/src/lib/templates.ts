export interface TemplateDef {
  id: string;
  name: string;
  description: string;
  category: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontHeading: string;
  fontBody: string;
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: "midnight-pulse",
    name: "Midnight Pulse",
    description: "Bold dark slides with vibrant electric accents — built for modern keynotes and product launches.",
    category: "Modern",
    primaryColor: "0F172A",
    accentColor: "38BDF8",
    backgroundColor: "0B1120",
    textColor: "F8FAFC",
    fontHeading: "Calibri",
    fontBody: "Calibri",
  },
  {
    id: "ivory-editorial",
    name: "Ivory Editorial",
    description: "Magazine-style layouts with elegant serifs and warm neutrals for thought leadership and storytelling.",
    category: "Editorial",
    primaryColor: "1F2937",
    accentColor: "B45309",
    backgroundColor: "FAF7F2",
    textColor: "1F2937",
    fontHeading: "Georgia",
    fontBody: "Georgia",
  },
  {
    id: "boardroom-blue",
    name: "Boardroom Blue",
    description: "Crisp corporate slides with a calm navy palette — ideal for executive updates and pitches.",
    category: "Corporate",
    primaryColor: "1E3A8A",
    accentColor: "F59E0B",
    backgroundColor: "FFFFFF",
    textColor: "1F2937",
    fontHeading: "Calibri",
    fontBody: "Calibri",
  },
  {
    id: "sunrise-gradient",
    name: "Sunrise Gradient",
    description: "Warm coral-to-amber gradients with rounded shapes for upbeat product demos and team kickoffs.",
    category: "Vibrant",
    primaryColor: "DB2777",
    accentColor: "F97316",
    backgroundColor: "FFF7ED",
    textColor: "1F2937",
    fontHeading: "Calibri",
    fontBody: "Calibri",
  },
  {
    id: "studio-mono",
    name: "Studio Mono",
    description: "High-contrast black-and-white minimalism with serif accents for confident, design-forward decks.",
    category: "Minimal",
    primaryColor: "111111",
    accentColor: "111111",
    backgroundColor: "FFFFFF",
    textColor: "111111",
    fontHeading: "Georgia",
    fontBody: "Calibri",
  },
  {
    id: "verdant-pitch",
    name: "Verdant Pitch",
    description: "Earthy greens and sand tones for sustainability stories, climate decks, and field reports.",
    category: "Organic",
    primaryColor: "065F46",
    accentColor: "D97706",
    backgroundColor: "F8FAF6",
    textColor: "1F2937",
    fontHeading: "Calibri",
    fontBody: "Calibri",
  },
];

export function getTemplate(id: string): TemplateDef {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]!;
}
