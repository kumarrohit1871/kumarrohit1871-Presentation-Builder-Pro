import OpenAI from "openai";

const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

if (!baseURL || !apiKey) {
  throw new Error(
    "AI_INTEGRATIONS_OPENAI_BASE_URL and AI_INTEGRATIONS_OPENAI_API_KEY must be set",
  );
}

export const openai = new OpenAI({ baseURL, apiKey });

export interface GeneratedSlide {
  layout: "title" | "section" | "content" | "bullets" | "two-column" | "quote" | "conclusion";
  title: string;
  subtitle?: string;
  bullets?: string[];
  body?: string;
  notes?: string;
}

export interface GeneratedDeck {
  title: string;
  slides: GeneratedSlide[];
}

const SYSTEM_PROMPT = `You are an expert presentation designer. Given a topic, optional supporting data, and structural constraints, you generate a complete, well-structured slide deck as JSON.

RULES:
- Output ONLY valid JSON matching the schema. No prose, no markdown fences.
- Always start with a "title" slide and end with a "conclusion" slide.
- Mix slide layouts naturally: bullets, two-column, content, section, quote.
- Keep bullets short and punchy (4-12 words each), 3-6 bullets per slide.
- For "two-column" layouts, supply 4-8 bullets — they will be split evenly into two columns.
- For "quote" layouts, put the quotation in body and the attribution in subtitle.
- For "content" layouts, body should be 1-3 sentences max.
- Titles must be specific and concrete, not generic ("Q3 Revenue Growth", not "Results").
- Speaker notes should be 1-2 sentences of helpful context.
- Never use emojis. Never use markdown.
- Use the user's supporting data faithfully — quote real numbers, names, and facts when provided.`;

const SCHEMA_HINT = {
  type: "object",
  properties: {
    title: { type: "string" },
    slides: {
      type: "array",
      items: {
        type: "object",
        properties: {
          layout: {
            type: "string",
            enum: ["title", "section", "content", "bullets", "two-column", "quote", "conclusion"],
          },
          title: { type: "string" },
          subtitle: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
          body: { type: "string" },
          notes: { type: "string" },
        },
        required: ["layout", "title"],
      },
    },
  },
  required: ["title", "slides"],
};

export async function generateDeck(input: {
  topic: string;
  dataInput?: string | null;
  audience?: string | null;
  tone?: string | null;
  slideCount: number;
}): Promise<GeneratedDeck> {
  const userPrompt = buildUserPrompt(input);

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 8192,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `${userPrompt}\n\nReturn JSON matching this shape:\n${JSON.stringify(SCHEMA_HINT)}`,
      },
    ],
  });

  const raw = response.choices[0]?.message?.content?.trim();
  if (!raw) throw new Error("AI returned empty response");

  const parsed = JSON.parse(raw) as GeneratedDeck;
  if (!parsed.title || !Array.isArray(parsed.slides) || parsed.slides.length === 0) {
    throw new Error("AI returned malformed deck");
  }
  return normalizeDeck(parsed, input.slideCount);
}

function buildUserPrompt(input: {
  topic: string;
  dataInput?: string | null;
  audience?: string | null;
  tone?: string | null;
  slideCount: number;
}): string {
  const lines: string[] = [];
  lines.push(`Topic: ${input.topic}`);
  lines.push(`Slide count: exactly ${input.slideCount} slides`);
  if (input.audience) lines.push(`Audience: ${input.audience}`);
  if (input.tone) lines.push(`Tone: ${input.tone}`);
  if (input.dataInput && input.dataInput.trim().length > 0) {
    lines.push("");
    lines.push("Supporting data / facts the user wants you to use:");
    lines.push("---");
    lines.push(input.dataInput.trim());
    lines.push("---");
  }
  lines.push("");
  lines.push(
    `Build a complete deck with exactly ${input.slideCount} slides. Use the supporting data as ground truth for any facts, numbers, names, or quotes. Make the structure feel like a curated, editorial presentation — not a flat list of bullets.`,
  );
  return lines.join("\n");
}

function normalizeDeck(deck: GeneratedDeck, target: number): GeneratedDeck {
  const slides = deck.slides
    .filter((s) => typeof s?.title === "string" && s.title.length > 0)
    .map((s) => ({
      layout: s.layout ?? "content",
      title: String(s.title),
      subtitle: s.subtitle ? String(s.subtitle) : undefined,
      bullets: Array.isArray(s.bullets) ? s.bullets.map(String) : undefined,
      body: s.body ? String(s.body) : undefined,
      notes: s.notes ? String(s.notes) : undefined,
    }));

  const trimmed = slides.slice(0, target);
  return { title: deck.title, slides: trimmed };
}
