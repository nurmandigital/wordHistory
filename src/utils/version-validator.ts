import fs from "fs";
import mammoth from "mammoth";

export interface VersionFileValidation {
  valid: boolean;
  error?: "missing" | "unreadable" | "corrupted";
  message?: string;
}

/**
 * Validate a version file (.docx) for existence, readability, and DOCX integrity.
 *
 * Checks performed:
 * 1. File existence (fs.existsSync)
 * 2. File readability (fs.readFileSync)
 * 3. DOCX structure validity (mammoth.extractRawText)
 *
 * @param filePath - Absolute or relative path to the version .docx file
 * @returns VersionFileValidation result
 */
export async function validateVersionFile(
  filePath: string,
): Promise<VersionFileValidation> {
  // Step 1: Check existence
  if (!fs.existsSync(filePath)) {
    return {
      valid: false,
      error: "missing",
      message: "File versi tidak ditemukan",
    };
  }

  // Step 2: Check readability
  let buffer: Buffer;
  try {
    buffer = fs.readFileSync(filePath);
  } catch (err: any) {
    return {
      valid: false,
      error: "unreadable",
      message: "File versi tidak dapat dibaca",
    };
  }

  // Step 3: Check DOCX integrity via mammoth
  try {
    await mammoth.extractRawText({ buffer });
  } catch (err: any) {
    return {
      valid: false,
      error: "corrupted",
      message: "File versi rusak atau bukan DOCX valid",
    };
  }

  return { valid: true };
}
