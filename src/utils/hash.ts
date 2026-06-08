const fs = require("fs");
const crypto = require("crypto");

function generateFileHash(filePath: string): string {
  const fileBuffer = fs.readFileSync(filePath);

  return crypto.createHash("sha256").update(fileBuffer).digest("hex");
}

module.exports = {
  generateFileHash,
};
