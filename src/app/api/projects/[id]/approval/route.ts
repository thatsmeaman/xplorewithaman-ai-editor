import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
const Body = z.object({ decision: z.enum(["approved", "revision_requested"]), notes: z.string().max(4000).optional() });
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = Body.safeParse(await req.json());
  if (!body.success) return NextResponse.json({ error: body.error.flatten() }, { status: 400 });
  const { data: render } = await supabaseAdmin.from("renders").select("id").eq("project_id", id).eq("render_type", "review").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!render) return NextResponse.json({ error: "No review render exists" }, { status: 409 });
  await supabaseAdmin.from("approvals").insert({ project_id: id, render_id: render.id, decision: body.data.decision, notes: body.data.notes || null });
  const nextStatus = body.data.decision === "approved" ? "approved" : "revision_requested";
  await supabaseAdmin.from("projects").update({ status: nextStatus }).eq("id", id);
  return NextResponse.json({ status: nextStatus });
}
