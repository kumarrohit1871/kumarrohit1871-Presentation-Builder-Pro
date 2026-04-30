import { pgTable, text, serial, integer, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const presentationsTable = pgTable(
  "presentations",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    topic: text("topic").notNull(),
    dataInput: text("data_input"),
    audience: text("audience"),
    tone: text("tone"),
    templateId: text("template_id").notNull(),
    slideCount: integer("slide_count").notNull(),
    status: text("status").notNull().default("ready"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userIdx: index("presentations_user_idx").on(table.userId),
  }),
);

export const insertPresentationSchema = createInsertSchema(presentationsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPresentation = z.infer<typeof insertPresentationSchema>;
export type Presentation = typeof presentationsTable.$inferSelect;

export const slidesTable = pgTable(
  "slides",
  {
    id: serial("id").primaryKey(),
    presentationId: integer("presentation_id")
      .notNull()
      .references(() => presentationsTable.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    layout: text("layout").notNull(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    bullets: jsonb("bullets").$type<string[]>().notNull().default([]),
    body: text("body"),
    notes: text("notes"),
  },
  (table) => ({
    presentationIdx: index("slides_presentation_idx").on(table.presentationId),
  }),
);

export const insertSlideSchema = createInsertSchema(slidesTable).omit({ id: true });
export type InsertSlide = z.infer<typeof insertSlideSchema>;
export type Slide = typeof slidesTable.$inferSelect;
