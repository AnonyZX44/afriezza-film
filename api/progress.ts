import {getRenderProgress} from "@remotion/vercel";
import {Sandbox} from "@vercel/sandbox";

export const config = {maxDuration: 60};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const sandboxId = url.searchParams.get("sandboxId");
  const cmdId = url.searchParams.get("cmdId");

  if (!sandboxId || !cmdId) {
    return Response.json({error: "sandboxId dan cmdId wajib"}, {status: 400});
  }

  const progress = await getRenderProgress({sandboxId, cmdId});

  if (progress.stage === "done" || progress.stage === "error") {
    await Sandbox.get({sandboxId})
      .then((sandbox) => sandbox.stop())
      .catch(() => undefined);
  }

  return Response.json(progress);
}
