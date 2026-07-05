#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { countMarkdownVolume } from "./counter";

function main(argv: string[]): number {
  const args = argv.slice(2);
  const jsonOutput = args.includes("--json");
  const filePaths = args.filter((arg) => !arg.startsWith("--"));

  if (filePaths.length === 0) {
    process.stderr.write(
      "使い方: md-volume-count <file.md> [file2.md ...] [--json]\n"
    );
    return 1;
  }

  const results = filePaths.map((filePath) => {
    const markdown = readFileSync(filePath, "utf-8");
    return { filePath, result: countMarkdownVolume(markdown) };
  });

  if (jsonOutput) {
    process.stdout.write(
      JSON.stringify(
        results.length === 1 ? results[0].result : results,
        null,
        2
      ) + "\n"
    );
    return 0;
  }

  for (const { filePath, result } of results) {
    process.stdout.write(`${filePath}\n`);
    process.stdout.write(`  本文文字数: ${result.bodyCharCount}\n`);
    process.stdout.write(`  図の数: ${result.imageCount}\n`);
    process.stdout.write(
      `  コードブロック数: ${result.codeBlockCount} (総行数: ${result.codeBlockLineCount})\n`
    );
    process.stdout.write(
      `  表の数: ${result.tableCount} (総行数: ${result.tableRowCount})\n`
    );
  }

  return 0;
}

process.exitCode = main(process.argv);
