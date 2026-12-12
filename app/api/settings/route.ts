import { connection } from "next/server";
import { z } from "zod";
import { MODELS } from "@/lib/ai/models";
import { availableProviders } from "@/lib/ai/providers";
import { getSavedModel, getShowPageRefs } from "@/lib/books";
import { getDb, LOCAL_USER_ID, schema } from "@/lib/db";
import { handleError, jsonError } from "@/lib/http";

async function current() {
  const db = await getDb();
  const model = await getSavedModel(db);
  return {
    model: model.id,
    showPageRefs: await getShowPageRefs(db),
    providers: availableProviders(),
  };
}

export async function GET() {
  await connection();
  try {
    return Response.json(await current());
  } catch (err) {
    return handleError(err);
  }
}

/** Change any of the settings; fields left out keep their value. */
const bodySchema = z.object({
  model: z.string().optional(),
  showPageRefs: z.boolean().optional(),
});

export async function PUT(req: Request) {
  try {
    const { model, showPageRefs } = bodySchema.parse(await req.json());
    if (model !== undefined) {
      const info = MODELS.find((m) => m.id === model);
      if (!info) return jsonError("Unknown model.", 400);
      if (!availableProviders()[info.provider]) {
        return jsonError(`Add an API key for ${info.label} first.`, 400, {
          code: "missing_key",
        });
      }
    }
    const db = await getDb();
    const set = {
      ...(model !== undefined && { model }),
      ...(showPageRefs !== undefined && { showPageRefs }),
    };
    if (Object.keys(set).length > 0) {
      await db
        .insert(schema.settings)
        // A first save may only change the toggle, so fill in the current model.
        .values({
          userId: LOCAL_USER_ID,
          model: model ?? (await getSavedModel(db)).id,
          showPageRefs: showPageRefs ?? false,
        })
        .onConflictDoUpdate({ target: schema.settings.userId, set });
    }
    return Response.json(await current());
  } catch (err) {
    return handleError(err);
  }
}
