import { CopyObjectCommand, DeleteObjectsCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const REGION = process.env.AWS_REGION || "ap-southeast-2";

let client: S3Client | undefined;

export function webcheckinBucket() {
  const bucket = process.env.WEBCHECKIN_BUCKET;
  if (!bucket) throw new Error("WEBCHECKIN_BUCKET is not set.");
  return bucket;
}

export function getWebcheckinS3() {
  if (!client) {
    client = new S3Client({ region: REGION, maxAttempts: 3 });
  }
  return client;
}

export async function putWebcheckinObject(key: string, body: Buffer | string, contentType: string) {
  await getWebcheckinS3().send(
    new PutObjectCommand({
      Bucket: webcheckinBucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      ServerSideEncryption: "AES256",
    }),
  );
}

export async function getWebcheckinObject(key: string) {
  return getWebcheckinS3().send(
    new GetObjectCommand({
      Bucket: webcheckinBucket(),
      Key: key,
    }),
  );
}

export async function listRecordKeys() {
  const keys: string[] = [];
  let token: string | undefined;
  do {
    const page = await getWebcheckinS3().send(
      new ListObjectsV2Command({
        Bucket: webcheckinBucket(),
        Prefix: "records/",
        ContinuationToken: token,
      }),
    );
    for (const item of page.Contents || []) {
      if (item.Key?.endsWith(".json")) keys.push(item.Key);
    }
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return keys;
}

export async function headWebcheckinObject(key: string) {
  return getWebcheckinS3().send(
    new HeadObjectCommand({
      Bucket: webcheckinBucket(),
      Key: key,
    }),
  );
}

export async function copyWebcheckinObject(sourceKey: string, key: string) {
  const bucket = webcheckinBucket();
  const copySource = `${bucket}/${sourceKey.split("/").map(encodeURIComponent).join("/")}`;
  await getWebcheckinS3().send(
    new CopyObjectCommand({
      Bucket: bucket,
      Key: key,
      CopySource: copySource,
      ServerSideEncryption: "AES256",
      MetadataDirective: "COPY",
    }),
  );
}

export async function deleteWebcheckinObjects(keys: string[]) {
  if (!keys.length) return;
  await getWebcheckinS3().send(
    new DeleteObjectsCommand({
      Bucket: webcheckinBucket(),
      Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true },
    }),
  );
}
