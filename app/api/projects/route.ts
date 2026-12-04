import crypto from "crypto";
import { desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db, projectAssets, projects } from "@/db";
import { deleteStorageObjects, uploadProjectAsset } from "@/lib/storage";
import { getAuthenticatedUser } from "@/lib/user-service";

const MAX_FILES = 6;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_PROMPT_LENGTH = 4000;

function deriveProjectName(prompt: string): string {
  const stopWords = new Set([
    "a",
    "an",
    "the",
    "for",
    "with",
    "that",
    "and",
    "or",
    "to",
    "of",
    "in",
    "on",
    "app",
    "mobile",
    "ios",
    "android",
  ]);
  const cleaned = prompt
    .replace(/^(please\s+)?(build|create|design|make|generate|develop)\s+(me\s+)?(an?\s+)?/i, "")
    .replace(/[^\w\s-]/g, " ")
    .trim();

  const words = cleaned.split(/\s+/).filter(Boolean);
  const picked: string[] = [];
  for (const w of words) {
    if (picked.length === 0 && stopWords.has(w.toLowerCase())) continue;
    if (picked.length >= 2 && stopWords.has(w.toLowerCase())) break;
    picked.push(w);
    if (picked.length >= 4) break;
  }

  while (picked.length > 1 && stopWords.has(picked[picked.length - 1].toLowerCase())) {
    picked.pop();
  }

  if (picked.length === 0) return "Untitled App";
  const titled = picked
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
  return titled.slice(0, 60);
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    const rows = await db
      .select({
        id: projects.id,
        name: projects.name,
        prompt: projects.prompt,
        status: projects.status,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
        assetCount: sql<number>`count(${projectAssets.id})::int`,
      })
      .from(projects)
      .leftJoin(projectAssets, eq(projectAssets.projectId, projects.id))
      .where(eq(projects.userId, user.id))
      .groupBy(projects.id)
      .orderBy(desc(projects.createdAt));

    return NextResponse.json({ projects: rows }, { status: 200 });
  } catch (err) {
    console.error("[GET /api/projects]", err);
    return NextResponse.json(
      { error: "Could not load your projects." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const uploadedKeys: string[] = [];

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in before creating a project." },
        { status: 401 }
      );
    }

    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Invalid form submission." },
        { status: 400 }
      );
    }

    const rawPrompt = formData.get("prompt");
    const prompt = typeof rawPrompt === "string" ? rawPrompt.trim() : "";

    if (!prompt) {
      return NextResponse.json(
        { error: "Please enter a prompt describing your mobile app." },
        { status: 400 }
      );
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json(
        { error: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.` },
        { status: 400 }
      );
    }

    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `You can upload at most ${MAX_FILES} reference files.` },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `${file.name} exceeds the 10 MB file size limit.` },
          { status: 400 }
        );
      }
    }

    const projectId = crypto.randomUUID();
    const name = deriveProjectName(prompt);

    // Upload assets to CloudHike S3 Storage only when the user clicks Send.
    const uploadedAssets: {
      id: string;
      fileName: string;
      contentType: string;
      sizeBytes: number;
      storageKey: string;
    }[] = [];

    for (const file of files) {
      const assetId = crypto.randomUUID();
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const contentType = file.type || "application/octet-stream";

      const { storageKey } = await uploadProjectAsset({
        userId: user.id,
        projectId,
        assetId,
        fileName: file.name,
        contentType,
        body: buffer,
      });

      uploadedKeys.push(storageKey);
      uploadedAssets.push({
        id: assetId,
        fileName: file.name,
        contentType,
        sizeBytes: file.size,
        storageKey,
      });
    }

    const created = await db.transaction(async (tx) => {
      const [project] = await tx
        .insert(projects)
        .values({
          id: projectId,
          userId: user.id,
          name,
          prompt,
          status: "created",
        })
        .returning();

      let assets: (typeof projectAssets.$inferSelect)[] = [];
      if (uploadedAssets.length > 0) {
        assets = await tx
          .insert(projectAssets)
          .values(
            uploadedAssets.map((a) => ({
              id: a.id,
              projectId,
              userId: user.id,
              fileName: a.fileName,
              contentType: a.contentType,
              sizeBytes: a.sizeBytes,
              storageKey: a.storageKey,
            }))
          )
          .returning();
      }

      return { project, assets };
    });

    return NextResponse.json(
      {
        project: {
          ...created.project,
          assetCount: created.assets.length,
        },
        assets: created.assets,
      },
      { status: 201 }
    );
  } catch (err) {
    // Clean up any S3 uploads if the DB write failed.
    await deleteStorageObjects(uploadedKeys);
    console.error("[POST /api/projects]", err);
    return NextResponse.json(
      { error: "Could not create your project right now. Please try again." },
      { status: 500 }
    );
  }
}
