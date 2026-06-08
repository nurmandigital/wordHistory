import fs from "fs";
import crypto from "crypto";

export function generateFileHash(filePath: string): string {
  const fileBuffer = fs.readFileSync(filePath);

  return crypto.createHash("sha256").update(fileBuffer).digest("hex");
}
