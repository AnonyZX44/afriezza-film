import path from "node:path";
import {addBundleToSandbox, createSandbox, renderMediaOnVercel} from "@remotion/vercel";

export const config = {maxDuration: 800};

export async function POST(req: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({error: "BLOB_READ_WRITE_TOKEN belum diset"}, {status: 500});
  }

  const body = await req.json().catch(() => ({}));
  const compositionId: string = body.compositionId ?? "Tes";
  const inputProps = body.inputProps ?? {};

  const sandbox = await createSandbox();
  await addBundleToSandbox({
    sandbox,
    bundleDir: path.join(process.cwd(), "build"),
  });

  const {sandboxId, cmdId} = await renderMediaOnVercel({
    sandbox,
    compositionId,
    inputProps,
    codec: "h264",
    detached: true,
    vercelBlob: {
      blobToken: process.env.BLOB_READ_WRITE_TOKEN,
      access: "public",
    },
  });

  return Response.json({sandboxId, cmdId});
}
