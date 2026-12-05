import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { data, error } = await supabaseAdmin.from("projects").select("*, scenes(*), assets(*), renders(*)").eq("id", id).single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json({ project: data });
}
