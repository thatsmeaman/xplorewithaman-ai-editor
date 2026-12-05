import OpenAI from "openai";
import { z } from "zod";
const schema = z.object({
  title: z.string(),
  estimated_duration_seconds: z.number().int().min(15).max(180),
  scenes: z.array(z.object({
    scene_number: z.number().int(),
    narration_excerpt: z.string(),
    visual_goal: z.string(),
    search_queries: z.array(z.string()).min(1).max(5),
    visual_type: z.enum(["historical_archive","stock_illustration","map","presenter"]),
    historical_accuracy_notes: z.string(),
    suggested_seconds: z.number().min(1).max(20),
    transition: z.enum(["cut","dissolve","fade"]),
    on_screen_text: z.string().nullable(),
  })).min(3).max(20),
});
export async function createScenePlan(client: OpenAI, script: string) {
  const res = await client.chat.completions.create({
    model: process.env.OPENAI_SCENE_MODEL || "gpt-4.1-mini",
    temperature: 0.25, response_format: { type: "json_object" },
    messages: [
      { role: "system", content: "You are a premium historical documentary editor. Break this presenter-led script into chronological scenes. Do not invent facts. Distinguish authentic archival material from modern illustrative stock. Keep narration intact. Return JSON with title, estimated_duration_seconds, scenes containing scene_number, narration_excerpt, visual_goal, search_queries, visual_type, historical_accuracy_notes, suggested_seconds, transition, on_screen_text." },
      { role: "user", content: script }
    ]
  });
  const content = res.choices[0]?.message?.content;
  if (!content) throw new Error("Empty scene plan");
  return schema.parse(JSON.parse(content));
}
