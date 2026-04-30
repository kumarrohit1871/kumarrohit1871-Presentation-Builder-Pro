import { Router, type IRouter, type Request, type Response } from "express";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db, presentationsTable, slidesTable, type Slide } from "@workspace/db";
import {
  CreatePresentationBody,
  GetPresentationParams,
  DeletePresentationParams,
  RegeneratePresentationParams,
  RegeneratePresentationBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { TEMPLATES, getTemplate } from "../lib/templates";
import { generateDeck } from "../lib/ai";
import { buildPptx } from "../lib/pptx";

const router: IRouter = Router();

const BASE_PATH = process.env.BASE_PATH ?? "/";

function downloadUrlFor(id: number): string {
  const base = BASE_PATH.endsWith("/") ? BASE_PATH : `${BASE_PATH}/`;
  return `${base}api/presentations/${id}/download`;
}

interface PresentationRow {
  id: number;
  userId: string;
  title: string;
  topic: string;
  dataInput: string | null;
  audience: string | null;
  tone: string | null;
  templateId: string;
  slideCount: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

function publicPresentation(p: PresentationRow) {
  return {
    id: p.id,
    title: p.title,
    topic: p.topic,
    templateId: p.templateId,
    slideCount: p.slideCount,
    status: p.status,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

function publicSlide(s: Slide) {
  return {
    id: s.id,
    presentationId: s.presentationId,
    position: s.position,
    layout: s.layout,
    title: s.title,
    subtitle: s.subtitle,
    bullets: s.bullets ?? [],
    body: s.body,
    notes: s.notes,
  };
}

function publicDetail(p: PresentationRow, slides: Slide[]) {
  return {
    ...publicPresentation(p),
    dataInput: p.dataInput,
    audience: p.audience,
    tone: p.tone,
    slides: slides.map(publicSlide),
    downloadUrl: downloadUrlFor(p.id),
  };
}

router.get("/presentations", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const rows = await db
    .select()
    .from(presentationsTable)
    .where(eq(presentationsTable.userId, userId))
    .orderBy(desc(presentationsTable.updatedAt));
  res.json(rows.map(publicPresentation));
});

router.get(
  "/presentations/recent",
  requireAuth,
  async (req, res): Promise<void> => {
    const userId = req.userId!;
    const rows = await db
      .select()
      .from(presentationsTable)
      .where(eq(presentationsTable.userId, userId))
      .orderBy(desc(presentationsTable.updatedAt))
      .limit(6);
    res.json(rows.map(publicPresentation));
  },
);

router.post("/presentations", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const parsed = CreatePresentationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tpl = TEMPLATES.find((t) => t.id === parsed.data.templateId);
  if (!tpl) {
    res.status(400).json({ error: "Unknown templateId" });
    return;
  }

  let deck;
  try {
    deck = await generateDeck({
      topic: parsed.data.topic,
      dataInput: parsed.data.dataInput ?? null,
      audience: parsed.data.audience ?? null,
      tone: parsed.data.tone ?? null,
      slideCount: parsed.data.slideCount,
    });
  } catch (err) {
    req.log.error({ err }, "AI deck generation failed");
    res.status(502).json({ error: "Failed to generate slides. Please try again." });
    return;
  }

  const [presentation] = await db
    .insert(presentationsTable)
    .values({
      userId,
      title: deck.title || parsed.data.topic,
      topic: parsed.data.topic,
      dataInput: parsed.data.dataInput ?? null,
      audience: parsed.data.audience ?? null,
      tone: parsed.data.tone ?? null,
      templateId: parsed.data.templateId,
      slideCount: deck.slides.length,
      status: "ready",
    })
    .returning();

  if (!presentation) {
    res.status(500).json({ error: "Failed to create presentation" });
    return;
  }

  const slideRows = await db
    .insert(slidesTable)
    .values(
      deck.slides.map((s, i) => ({
        presentationId: presentation.id,
        position: i,
        layout: s.layout,
        title: s.title,
        subtitle: s.subtitle ?? null,
        bullets: s.bullets ?? [],
        body: s.body ?? null,
        notes: s.notes ?? null,
      })),
    )
    .returning();

  res.status(201).json(publicDetail(presentation, slideRows));
});

router.get("/presentations/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetPresentationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const userId = req.userId!;
  const [presentation] = await db
    .select()
    .from(presentationsTable)
    .where(
      and(
        eq(presentationsTable.id, params.data.id),
        eq(presentationsTable.userId, userId),
      ),
    );
  if (!presentation) {
    res.status(404).json({ error: "Presentation not found" });
    return;
  }
  const slides = await db
    .select()
    .from(slidesTable)
    .where(eq(slidesTable.presentationId, presentation.id))
    .orderBy(slidesTable.position);
  res.json(publicDetail(presentation, slides));
});

router.delete(
  "/presentations/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = DeletePresentationParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const userId = req.userId!;
    const [deleted] = await db
      .delete(presentationsTable)
      .where(
        and(
          eq(presentationsTable.id, params.data.id),
          eq(presentationsTable.userId, userId),
        ),
      )
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Presentation not found" });
      return;
    }
    res.sendStatus(204);
  },
);

router.post(
  "/presentations/:id/regenerate",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = RegeneratePresentationParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const body = RegeneratePresentationBody.safeParse(req.body ?? {});
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }
    const userId = req.userId!;
    const [existing] = await db
      .select()
      .from(presentationsTable)
      .where(
        and(
          eq(presentationsTable.id, params.data.id),
          eq(presentationsTable.userId, userId),
        ),
      );
    if (!existing) {
      res.status(404).json({ error: "Presentation not found" });
      return;
    }

    const templateId = body.data.templateId ?? existing.templateId;
    const tone = body.data.tone ?? existing.tone ?? null;
    const slideCount = body.data.slideCount ?? existing.slideCount;
    if (!TEMPLATES.find((t) => t.id === templateId)) {
      res.status(400).json({ error: "Unknown templateId" });
      return;
    }

    let deck;
    try {
      deck = await generateDeck({
        topic: existing.topic,
        dataInput: existing.dataInput,
        audience: existing.audience,
        tone,
        slideCount,
      });
    } catch (err) {
      req.log.error({ err }, "AI deck regeneration failed");
      res.status(502).json({ error: "Failed to regenerate slides. Please try again." });
      return;
    }

    const [updated] = await db
      .update(presentationsTable)
      .set({
        title: deck.title || existing.title,
        templateId,
        tone,
        slideCount: deck.slides.length,
        status: "ready",
      })
      .where(eq(presentationsTable.id, existing.id))
      .returning();

    await db.delete(slidesTable).where(eq(slidesTable.presentationId, existing.id));
    const slideRows = await db
      .insert(slidesTable)
      .values(
        deck.slides.map((s, i) => ({
          presentationId: existing.id,
          position: i,
          layout: s.layout,
          title: s.title,
          subtitle: s.subtitle ?? null,
          bullets: s.bullets ?? [],
          body: s.body ?? null,
          notes: s.notes ?? null,
        })),
      )
      .returning();

    res.json(publicDetail(updated!, slideRows));
  },
);

router.get(
  "/presentations/:id/download",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = GetPresentationParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const userId = req.userId!;
    const [presentation] = await db
      .select()
      .from(presentationsTable)
      .where(
        and(
          eq(presentationsTable.id, params.data.id),
          eq(presentationsTable.userId, userId),
        ),
      );
    if (!presentation) {
      res.status(404).json({ error: "Presentation not found" });
      return;
    }
    const slides = await db
      .select()
      .from(slidesTable)
      .where(eq(slidesTable.presentationId, presentation.id))
      .orderBy(slidesTable.position);

    const template = getTemplate(presentation.templateId);
    const buffer = await buildPptx({
      title: presentation.title,
      topic: presentation.topic,
      template,
      slides: slides.map((s) => ({
        layout: s.layout,
        title: s.title,
        subtitle: s.subtitle,
        bullets: s.bullets ?? [],
        body: s.body,
        notes: s.notes,
      })),
    });

    const safeName = presentation.title
      .replace(/[^a-z0-9-_]+/gi, "_")
      .slice(0, 60) || "presentation";
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeName}.pptx"`,
    );
    res.setHeader("Content-Length", String(buffer.length));
    res.end(buffer);
  },
);

router.get("/me/stats", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const all = await db
    .select()
    .from(presentationsTable)
    .where(eq(presentationsTable.userId, userId))
    .orderBy(desc(presentationsTable.updatedAt));

  const totalPresentations = all.length;
  const totalSlides = all.reduce((sum, p) => sum + p.slideCount, 0);
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const presentationsThisWeek = all.filter((p) => p.createdAt >= oneWeekAgo).length;

  const counts = new Map<string, number>();
  for (const p of all) counts.set(p.templateId, (counts.get(p.templateId) ?? 0) + 1);
  let favoriteTemplate: string | null = null;
  let max = 0;
  for (const [k, v] of counts) {
    if (v > max) {
      favoriteTemplate = k;
      max = v;
    }
  }

  // Suppress unused import lint
  void gte;
  void sql;

  res.json({
    totalPresentations,
    totalSlides,
    presentationsThisWeek,
    favoriteTemplate,
    recent: all.slice(0, 5).map(publicPresentation),
  });
});

export default router;
