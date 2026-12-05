import { Worker } from "bullmq";
import IORedis from "ioredis";
import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";
import { createScenePlan } from "./planner";
import { searchStock } from "./stock";
import { renderReview } from "./render";

const connection = new IORedis(process.env.REDIS_URL!, { maxRetriesPerRequest: null });
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const worker = new Worker("xwa-production", async job => {
  const { projectId } = job.data as { projectId: string };
  const { data: project, error } = await db.from("projects").select("*").eq("id", projectId).single();
  if (error || !project) throw new Error("Project not found");

  await db.from("projects").update({ status: "analysing" }).eq("id", projectId);
  const plan = await createScenePlan(openai, project.script);

  await db.from("scenes").delete().eq("project_id", projectId);
  for (const scene of plan.scenes) {
    const { data: sceneRow, error: sceneError } = await db.from("scenes").insert({
      project_id: projectId, scene_number: scene.scene_number,
      narration_excerpt: scene.narration_excerpt, visual_goal: scene.visual_goal,
      search_queries: scene.search_queries, visual_type: scene.visual_type,
      historical_accuracy_notes: scene.historical_accuracy_notes,
      duration_seconds: scene.suggested_seconds, transition: scene.transition,
      on_screen_text: scene.on_screen_text,
    }).select().single();
    if (sceneError) throw sceneError;
    if (scene.visual_type !== "presenter") {
      const results = await searchStock(scene.search_queries[0]);
      for (const asset of results.slice(0, 5)) {
        await db.from("assets").insert({
          project_id: projectId, scene_id: sceneRow.id, asset_type: "stock_video",
          provider: asset.provider, provider_asset_id: asset.providerAssetId,
          source_url: asset.downloadUrl, preview_url: asset.previewUrl,
          description: asset.description, license_note: asset.licenseNote, status: "candidate",
        });
      }
    }
    await job.updateProgress(Math.round((scene.scene_number / plan.scenes.length) * 50));
  }

  await db.from("projects").update({ status: "rendering" }).eq("id", projectId);
  const render = await renderReview(projectId, plan);
  await db.from("renders").insert({
    project_id: projectId, render_type: "review", storage_key: render.storageKey,
    duration_seconds: plan.estimated_duration_seconds, status: "ready",
  });
  await db.from("projects").update({ status: "awaiting_approval" }).eq("id", projectId);
  return { projectId, status: "awaiting_approval" };
}, { connection, concurrency: 1 });

worker.on("failed", async (job, err) => {
  if (job?.data?.projectId) await db.from("projects").update({ status: "failed", error_message: err.message }).eq("id", job.data.projectId);
});
console.log("XploreWithAman worker online");
