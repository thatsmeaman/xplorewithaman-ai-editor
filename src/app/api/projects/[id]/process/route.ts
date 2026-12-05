import { NextResponse } from "next/server";
import { productionQueue } from "@/lib/queue";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { data: project, error } = await supabaseAdmin.from("projects").select("id,status").eq("id", id).single();
  if (error || !project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (["processing", "rendering"].includes(project.status)) return NextResponse.json({ error: "Already processing" }, { status: 409 });
  await supabaseAdmin.from("projects").update({ status: "queued" }).eq("id", id);
  const job = await productionQueue.add("process-project", { projectId: id }, {
    attempts: 3, backoff: { type: "exponential", delay: 10000 }, removeOnComplete: 100, removeOnFail: 500,
  });
  return NextResponse.json({ queued: true, jobId: job.id }, { status: 202 });
}
