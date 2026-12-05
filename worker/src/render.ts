import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const exec = promisify(execFile);

/**
 * Placeholder render adapter. Production implementation should:
 * 1) download approved stock assets and presenter source from R2,
 * 2) generate a Remotion inputProps timeline,
 * 3) call `npx remotion render`,
 * 4) upload MP4 to R2 and return the object key.
 *
 * It intentionally fails closed until a real render is configured; the pipeline
 * must never report a fake preview as ready for approval.
 */
export async function renderReview(_projectId: string, _plan: unknown): Promise<{storageKey:string}> {
  throw new Error("Render adapter not configured. Implement Remotion composition and R2 upload before enabling approval.");
}
