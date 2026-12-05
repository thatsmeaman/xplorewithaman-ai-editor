import OpenAI from "openai";
import { z } from "zod";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const ScenePlanSchema = z.object({
  title: z.string(),
  estimated_duration_seconds: z.number().int().min(15).max(180),
  scenes: z.array(z.object({
    scene_number: z.number().int(),
    narration_excerpt: z.string(),
    visual_goal: z.string(),
    search_queries: z.array(z.string()).min(1).max(5),
    visual_type: z.enum(["historical_archive", "stock_illustration", "map", "presenter"]),
    historical_accuracy_notes: z.string(),
    suggested_seconds: z.number().min(1).max(20),
    transition: z.enum(["cut", "dissolve", "fade"]),
    on_screen_text: z.string().nullable(),
  })).min(3).max(20),
});
export type ScenePlan = z.infer<typeof ScenePlanSchema>;

export async function createScenePlan(script: string): Promise<ScenePlan> {
  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_SCENE_MODEL || "gpt-4.1-mini",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: `You are the visual story editor for XploreWithAman, a premium short-form historical documentary series. Break the supplied script into chronological, narration-aligned scenes. Do not invent facts. Distinguish genuine archival material from modern illustrative stock. For each scene create practical stock search queries. Keep the presenter as the primary narrator; B-roll supports rather than replaces narration. Return JSON with title, estimated_duration_seconds, scenes. Each scene requires scene_number, narration_excerpt, visual_goal, search_queries, visual_type, historical_accuracy_notes, suggested_seconds, transition, on_screen_text.` },
      { role: "user", content: script },
    ],
  });
  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error("OpenAI returned an empty scene plan");
  return ScenePlanSchema.parse(JSON.parse(raw));
}
