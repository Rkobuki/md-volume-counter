import test from "node:test";
import assert from "node:assert/strict";
import { countMarkdownVolume } from "./counter";

test("箇条書き・引用・インラインコードの本文を数える", () => {
  const md = ["- これは箇条書きです。", "> これは引用文です。", "`useState` を使います。"].join(
    "\n"
  );
  const result = countMarkdownVolume(md);
  const expected = "これは箇条書きです。これは引用文です。useState を使います。".replace(
    /[\s　]/g,
    ""
  );
  assert.equal(result.bodyCharCount, Array.from(expected).length);
});

test("URLは本文文字数から除外する", () => {
  const md = "詳しくは https://example.com/articles/very-long-url を参照してください。";
  const result = countMarkdownVolume(md);
  const expected = Array.from("詳しくはを参照してください。").length;
  assert.equal(result.bodyCharCount, expected);
});

test("Markdownリンクはリンクテキストのみ数える", () => {
  const md = "[公式ドキュメント](https://example.com/very/long/url)";
  const result = countMarkdownVolume(md);
  assert.equal(result.bodyCharCount, Array.from("公式ドキュメント").length);
});

test("Markdown画像は図として数え、本文には含めない", () => {
  const md = "![構成図](images/architecture.png)";
  const result = countMarkdownVolume(md);
  assert.equal(result.imageCount, 1);
  assert.equal(result.bodyCharCount, 0);
});

test("Base64画像は図として数え、本文には含めない", () => {
  const md =
    "![画像](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...)";
  const result = countMarkdownVolume(md);
  assert.equal(result.imageCount, 1);
  assert.equal(result.bodyCharCount, 0);
});

test("HTMLタグは除去し表示テキストのみ数える", () => {
  const md = "<p>これは本文です。</p>";
  const result = countMarkdownVolume(md);
  assert.equal(result.bodyCharCount, Array.from("これは本文です。").length);
});

test("HTML属性値(Base64)は本文に含めずimgタグは図として数える", () => {
  const md =
    '<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..." alt="構成図">';
  const result = countMarkdownVolume(md);
  assert.equal(result.imageCount, 1);
  assert.equal(result.bodyCharCount, 0);
});

test("HTML imgタグは図として数える", () => {
  const md = '<img src="image.png" alt="構成図">';
  const result = countMarkdownVolume(md);
  assert.equal(result.imageCount, 1);
  assert.equal(result.bodyCharCount, 0);
});

test("HTMLのaタグは表示テキストのみ数える", () => {
  const md = '<a href="https://example.com/very/long/url">公式サイト</a>';
  const result = countMarkdownVolume(md);
  assert.equal(result.bodyCharCount, Array.from("公式サイト").length);
});

test("コードブロックは本文文字数に含めず行数を数える", () => {
  const md = [
    "```ts",
    'const image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...";',
    "```",
  ].join("\n");
  const result = countMarkdownVolume(md);
  assert.equal(result.bodyCharCount, 0);
  assert.equal(result.codeBlockCount, 1);
  assert.equal(result.codeBlockLineCount, 1);
});

test("表は本文文字数に含めず表数・行数を数える", () => {
  const md = ["| 項目 | 内容 |", "|---|---|", "| URL | https://example.com |"].join(
    "\n"
  );
  const result = countMarkdownVolume(md);
  assert.equal(result.bodyCharCount, 0);
  assert.equal(result.tableCount, 1);
  assert.equal(result.tableRowCount, 3);
});

test("複数の表は別々にカウントする", () => {
  const md = [
    "| A | B |",
    "|---|---|",
    "| 1 | 2 |",
    "",
    "本文です。",
    "",
    "| C | D |",
    "|---|---|",
  ].join("\n");
  const result = countMarkdownVolume(md);
  assert.equal(result.tableCount, 2);
  assert.equal(result.tableRowCount, 5);
  assert.equal(result.bodyCharCount, Array.from("本文です。").length);
});
