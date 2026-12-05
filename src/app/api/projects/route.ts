import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";

const Body = z.object({
  title: z.string().min(2).max(180),
  script: z.string().min(50).max(30000),
  targetDuration: z.number().int().min(15).max(180).default(60),
});

export async function POST(req: NextRequest) {
  // TODO production: derive user ID from verified Supabase Auth session; do not accept owner_id from client.
  const parsed = Body.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { data, error } = await supabaseAdmin.from("projects").insert({
    title: parsed.data.title,
    script: parsed.data.script,
    target_duration_seconds: parsed.data.targetDuration,
    status: "draft",
  }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ project: data }, { status: 201 });
}
