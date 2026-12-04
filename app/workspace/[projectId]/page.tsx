import { notFound, redirect } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";

import { db, projectAssets, projects } from "@/db";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { getAssetSignedUrl } from "@/lib/storage";
import { getAuthenticatedUser } from "@/lib/user-service";

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/");
  }

  const { projectId } = await params;

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)))
    .limit(1);

  if (!project) {
    notFound();
  }

  const rawAssets = await db
    .select()
    .from(projectAssets)
    .where(eq(projectAssets.projectId, project.id))
    .orderBy(asc(projectAssets.createdAt));

  const assets = await Promise.all(
    rawAssets.map(async (asset) => ({
      id: asset.id,
      fileName: asset.fileName,
      contentType: asset.contentType,
      sizeBytes: asset.sizeBytes,
      url: await getAssetSignedUrl(asset.storageKey).catch(() => null),
    }))
  );

  return (
    <WorkspaceShell
      project={{
        id: project.id,
        name: project.name,
        prompt: project.prompt,
        status: project.status,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      }}
      assets={assets}
      credits={user.credits}
    />
  );
}
