"use client";
import { useState } from "react";
export default function Home() {
  const [title,setTitle]=useState("");
  const [script,setScript]=useState("");
  const [file,setFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("Create a story project to begin.");
  async function start() {
    if(!title.trim() || script.trim().length<50 || !file){setStatus("Add a title, a script of at least 50 characters, and a presenter video.");return;}
    setBusy(true);
    try {
      setStatus("Creating project…");
      const created=await fetch("/api/projects",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,script,targetDuration:60})});
      const c=await created.json(); if(!created.ok) throw new Error(c.error?.message||JSON.stringify(c.error)||"Project creation failed");
      setStatus("Preparing secure upload…");
      const signed=await fetch(`/api/projects/${c.project.id}/assets/presign`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({filename:file.name,contentType:file.type,assetType:"presenter_video"})});
      const s=await signed.json(); if(!signed.ok) throw new Error(s.error?.message||"Could not prepare upload");
      setStatus("Uploading presenter footage…");
      const uploaded=await fetch(s.uploadUrl,{method:"PUT",headers:{"Content-Type":file.type},body:file});
      if(!uploaded.ok) throw new Error("R2 upload failed. Check bucket CORS and credentials.");
      setStatus("Queueing AI production…");
      const queued=await fetch(`/api/projects/${c.project.id}/process`,{method:"POST"});
      const q=await queued.json(); if(!queued.ok) throw new Error(q.error||"Could not queue production");
      setStatus(`Project created: ${c.project.id}\nJob queued: ${q.jobId}\nThe worker will analyse the script and prepare a scene plan. Rendering is disabled until the Remotion/R2 render adapter is completed.`);
    } catch(e:any) { setStatus(`Error: ${e.message}`); }
    finally {setBusy(false);}
  }
  return <main>
    <div className="brand">XploreWithAman · AI DOCUMENTARY STUDIO</div>
    <h1>500 Stories.<br/>One production engine.</h1>
    <p className="muted">Upload a presenter-led script and raw recording. The production pipeline analyses the story, sources relevant stock and prepares an approval-ready documentary.</p>
    <section className="panel">
      <h2>New story</h2>
      <label>Story title</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="The man who tried to conquer Antarctica"/>
      <label>Presenter-led script</label><textarea value={script} onChange={e=>setScript(e.target.value)} placeholder="Paste your complete narration script here…"/>
      <label>Raw presenter video</label><input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={e=>setFile(e.target.files?.[0]||null)}/>
      <button disabled={busy} onClick={start}>{busy?"Working…":"Create project & queue AI edit"}</button>
    </section>
    <section className="panel"><h2>Production status</h2><div className="status">{status}</div></section>
    <p className="muted">Private pilot build. Protect this deployment with Cloudflare Access until Supabase user authentication and owner-scoped RLS policies are implemented.</p>
  </main>;
}
