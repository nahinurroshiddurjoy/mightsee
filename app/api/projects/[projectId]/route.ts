import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db, projectAssets, projects } from "@/db";
import { getAssetSignedUrl } from "@/lib/storage";
import { getAuthenticatedUser } from "@/lib/user-service";

export async function GET(
  _req: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    const { projectId } = await context.params;
    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)))
      .limit(1);

    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const rawAssets = await db
      .select()
      .from(projectAssets)
      .where(eq(projectAssets.projectId, project.id))
      .orderBy(asc(projectAssets.createdAt));

    const assets = await Promise.all(
      rawAssets.map(async (asset) => ({
        ...asset,
        url: await getAssetSignedUrl(asset.storageKey).catch(() => null),
      }))
    );

    return NextResponse.json({ project, assets }, { status: 200 });
  } catch (err) {
    console.error("[GET /api/projects/[projectId]]", err);
    return NextResponse.json(
      { error: "Could not load project." },
      { status: 500 }
    );
  }
}
