import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const globalForS3 = globalThis as unknown as { __s3Client?: S3Client };

function getStorageConfig() {
  const endpoint = process.env.S3_ENDPOINT;
  const region = process.env.S3_REGION;
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

  if (!endpoint || !region || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error("CloudHike Storage (S3_*) environment variables are not configured.");
  }

  return { endpoint, region, bucket, accessKeyId, secretAccessKey };
}

function getS3Client(): { client: S3Client; bucket: string } {
  const cfg = getStorageConfig();
  if (!globalForS3.__s3Client) {
    globalForS3.__s3Client = new S3Client({
      endpoint: cfg.endpoint,
      region: cfg.region,
      forcePathStyle: true,
      // Without this, presigned browser uploads carry a checksum and fail.
      requestChecksumCalculation: "WHEN_REQUIRED",
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    });
  }
  return { client: globalForS3.__s3Client, bucket: cfg.bucket };
}

function sanitizeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() || "asset";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/^_+|_+$/g, "");
  return (cleaned || "asset").slice(0, 120);
}

export async function uploadProjectAsset(input: {
  userId: string;
  projectId: string;
  assetId: string;
  fileName: string;
  contentType: string;
  body: Buffer;
}): Promise<{ storageKey: string }> {
  const { client, bucket } = getS3Client();
  const safeName = sanitizeFileName(input.fileName);
  const storageKey = `projects/${input.userId}/${input.projectId}/${input.assetId}-${safeName}`;

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: storageKey,
      Body: input.body,
      ContentType: input.contentType || "application/octet-stream",
    })
  );

  return { storageKey };
}

export async function deleteStorageObjects(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  try {
    const { client, bucket } = getS3Client();
    await Promise.allSettled(
      keys.map((key) =>
        client.send(
          new DeleteObjectCommand({
            Bucket: bucket,
            Key: key,
          })
        )
      )
    );
  } catch {
    // Best-effort cleanup
  }
}

export async function getAssetSignedUrl(
  storageKey: string,
  expiresInSeconds = 3600
): Promise<string> {
  const { client, bucket } = getS3Client();
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: storageKey,
    }),
    { expiresIn: expiresInSeconds }
  );
}
