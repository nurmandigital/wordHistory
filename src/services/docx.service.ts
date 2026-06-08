import mammoth from "mammoth";
import fs from "fs";

export async function readDocx(filePath: string): Promise<string> {
  const buffer = fs.readFileSync(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export async function getParagraphs(filePath: string): Promise<string[]> {
  const buffer = fs.readFileSync(filePath);
  const result = await mammoth.extractRawText({ buffer });
  const text = result.value;

  return text
    .split("\n")
    .map((line: string) => line.trim())
    .filter((line: string) => line.length > 0);
}
