import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import PDFDocument from "pdfkit";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outputPath = path.join(root, "team-planner-source-code.pdf");

const INCLUDE_ROOT_FILES = new Set([
  "package.json",
  "tsconfig.json",
  "next.config.ts",
  "eslint.config.mjs",
  "components.json",
  "README.md",
  "AGENTS.md",
]);

const INCLUDE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".css",
  ".json",
  ".md",
]);

const EXCLUDE_DIR_NAMES = new Set([
  ".git",
  ".next",
  ".vercel",
  "node_modules",
  "coverage",
  "out",
  "build",
  "tmp-pdf",
  "public",
  "scripts",
]);

const EXCLUDE_FILE_NAMES = new Set([
  "package-lock.json",
  "team-planner-source-code.pdf",
  "next-env.d.ts",
]);

function collectFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    const relative = path.relative(root, fullPath).replaceAll("\\", "/");

    if (entry.isDirectory()) {
      if (EXCLUDE_DIR_NAMES.has(entry.name)) {
        continue;
      }
      collectFiles(fullPath, files);
      continue;
    }

    if (EXCLUDE_FILE_NAMES.has(entry.name) || relative === "team-planner-source-code.pdf") {
      continue;
    }

    const ext = path.extname(entry.name);
    const isSrc = relative.startsWith("src/");
    const isRootConfig =
      INCLUDE_ROOT_FILES.has(entry.name) && !relative.includes("/");

    if (!isSrc && !isRootConfig) {
      continue;
    }

    if (!INCLUDE_EXTENSIONS.has(ext)) {
      continue;
    }

    files.push(relative);
  }

  return files;
}

function wrapLine(text, maxChars) {
  if (text.length <= maxChars) {
    return [text.length === 0 ? " " : text];
  }

  const lines = [];
  let remaining = text;

  while (remaining.length > maxChars) {
    let splitAt = remaining.lastIndexOf(" ", maxChars);
    if (splitAt < Math.floor(maxChars * 0.55)) {
      splitAt = maxChars;
    }
    lines.push(remaining.slice(0, splitAt));
    remaining = remaining.slice(splitAt);
  }

  if (remaining.length > 0) {
    lines.push(remaining);
  }

  return lines;
}

async function main() {
  const files = collectFiles(root).sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    throw new Error("No source files found for PDF generation.");
  }

  console.log(`Including ${files.length} files`);

  const doc = new PDFDocument({
    margin: 48,
    size: "A4",
    bufferPages: true,
    autoFirstPage: true,
    info: {
      Title: "Team Planner — Source Code",
      Author: "Panthoris Frontend Assessment",
    },
  });

  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  const contentWidth =
    doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const bottomLimit = () => doc.page.height - doc.page.margins.bottom - 24;

  function ensureSpace(height = 14) {
    if (doc.y + height > bottomLimit()) {
      doc.addPage();
    }
  }

  // Cover
  doc.font("Helvetica-Bold").fontSize(24).fillColor("#111111");
  doc.text("Team Planner — Source Code", { align: "center" });
  doc.moveDown(0.8);
  doc.font("Helvetica").fontSize(12).fillColor("#333333");
  doc.text("Panthoris frontend assessment submission package.", {
    align: "center",
  });
  doc.moveDown(1.5);
  doc.font("Helvetica-Bold").fontSize(12).fillColor("#111111").text("Technical stack");
  doc.moveDown(0.4);
  doc.font("Helvetica").fontSize(11).fillColor("#333333");
  for (const item of [
    "Next.js App Router",
    "React + TypeScript (strict)",
    "Tailwind CSS v4",
    "shadcn/ui + Base UI",
    "Lucide React",
    "Zod",
    "localStorage persistence",
    "In-memory fake API (1s delay, 20% failure)",
  ]) {
    doc.text(`• ${item}`);
  }
  doc.moveDown(1.2);
  doc.font("Helvetica").fontSize(10).fillColor("#555555");
  doc.text(
    `Generated ${new Date().toISOString().slice(0, 10)} · ${files.length} files`
  );

  const codeFontSize = 8;
  const maxCodeChars = 96;

  for (const relative of files) {
    doc.addPage();
    ensureSpace(30);
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#111111");
    doc.text(relative, { width: contentWidth });
    doc.moveDown(0.25);
    const ruleY = doc.y;
    doc
      .moveTo(doc.page.margins.left, ruleY)
      .lineTo(doc.page.margins.left + contentWidth, ruleY)
      .strokeColor("#cccccc")
      .lineWidth(0.5)
      .stroke();
    doc.moveDown(0.45);

    const absolute = path.join(root, relative);
    const content = fs.readFileSync(absolute, "utf8").replace(/\r\n/g, "\n");
    const sourceLines = content.length === 0 ? [""] : content.split("\n");
    const lineNumberWidth = String(sourceLines.length).length;

    doc.font("Courier").fontSize(codeFontSize).fillColor("#111111");

    for (let index = 0; index < sourceLines.length; index += 1) {
      const wrapped = wrapLine(sourceLines[index], maxCodeChars);
      for (let wrapIndex = 0; wrapIndex < wrapped.length; wrapIndex += 1) {
        ensureSpace(11);
        const prefix =
          wrapIndex === 0
            ? `${String(index + 1).padStart(lineNumberWidth, " ")} | `
            : `${" ".repeat(lineNumberWidth)} | `;
        doc.text(`${prefix}${wrapped[wrapIndex]}`, {
          width: contentWidth,
          lineGap: 1,
          paragraphGap: 0,
        });
      }
    }
  }

  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i += 1) {
    doc.switchToPage(range.start + i);
    doc.save();
    doc.font("Helvetica").fontSize(9).fillColor("#666666");
    doc.text(`Page ${i + 1} of ${range.count}`, 48, doc.page.height - 36, {
      width: contentWidth,
      align: "center",
      lineBreak: false,
    });
    doc.restore();
  }

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  const stats = fs.statSync(outputPath);
  console.log(`Wrote ${outputPath} (${stats.size} bytes, ${range.count} pages)`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
