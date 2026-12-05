import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createUploadUrl } from "@/lib/storage";
import { supabaseAdmin } from "@/lib/supabase";

const Body = z.object({
  filename: z.string().min(1).max(240),
  contentType: z.enum(["video/mp4", "video/quicktime", "video/webm", "audio/mpeg", "audio/mp4"]),
  assetType: z.enum(["presenter_video", "voice_audio", "reference"]),
});

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = Body.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const ext = parsed.data.filename.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "bin";
  const key = `projects/${id}/uploads/${crypto.randomUUID()}.${ext}`;
  const uploadUrl = await createUploadUrl(key, parsed.data.contentType);
  const { error } = await supabaseAdmin.from("assets").insert({
    project_id: id, asset_type: parsed.data.assetType, storage_key: key,
    provider: "user_upload", filename: parsed.data.filename,
    mime_type: parsed.data.contentType, status: "upload_pending",
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ uploadUrl, storageKey: key, expiresInSeconds: 900 });
}
