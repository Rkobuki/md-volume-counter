export interface VolumeCountResult {
  /** 本文文字数（空白・改行を除く可視文字数） */
  bodyCharCount: number;
  /** 図の数（Markdown画像 + HTML imgタグ） */
  imageCount: number;
  /** コードブロックの数 */
  codeBlockCount: number;
  /** コードブロックの総行数（フェンス行を含まない） */
  codeBlockLineCount: number;
  /** 表の数 */
  tableCount: number;
  /** 表の総行数 */
  tableRowCount: number;
}

const MD_IMAGE_RE = /!\[[^\]]*\]\([^)]*\)/g;
const HTML_IMG_RE = /<img\b[^>]*>/gi;
const HTML_ANCHOR_RE = /<a\b[^>]*>([\s\S]*?)<\/a>/gi;
const HTML_TAG_RE = /<\/?[a-zA-Z!][^>]*>/g;
const MD_LINK_RE = /\[([^\]]*)\]\(([^)]*)\)/g;
const URL_RE = /https?:\/\/[^\s)\]]+/g;
const DATA_URI_RE = /data:[a-zA-Z0-9/+.-]+;base64,[A-Za-z0-9+/=]*/g;
const HEADING_RE = /^\s{0,3}#{1,6}\s+/;
const BLOCKQUOTE_RE = /^(\s*>\s?)+/;
const BULLET_RE = /^\s*[-*+]\s+/;
const ORDERED_RE = /^\s*\d+[.)]\s+/;
const HR_RE = /^\s*([-*_])\1{2,}\s*$/;
const INLINE_CODE_RE = /`([^`]*)`/g;
const EMPHASIS_3_RE = /(\*\*\*|___)([^*_]+)\1/g;
const EMPHASIS_2_RE = /(\*\*|__)([^*_]+)\1/g;
const EMPHASIS_1_RE = /(\*|_)([^*_]+)\1/g;
const FENCE_RE = /^\s*(`{3,}|~{3,})/;
const WHITESPACE_RE = /[\s　]/g;

function stripFigures(line: string): { text: string; imageCount: number } {
  let imageCount = 0;
  let text = line.replace(MD_IMAGE_RE, () => {
    imageCount++;
    return "";
  });
  text = text.replace(HTML_IMG_RE, () => {
    imageCount++;
    return "";
  });
  return { text, imageCount };
}

function stripMarkdownSyntax(line: string): string {
  let text = line;
  text = text.replace(HEADING_RE, "");
  text = text.replace(BLOCKQUOTE_RE, "");
  text = text.replace(BULLET_RE, "");
  text = text.replace(ORDERED_RE, "");
  if (HR_RE.test(text)) {
    return "";
  }
  text = text.replace(INLINE_CODE_RE, "$1");
  text = text.replace(EMPHASIS_3_RE, "$2");
  text = text.replace(EMPHASIS_2_RE, "$2");
  text = text.replace(EMPHASIS_1_RE, "$2");
  return text;
}

function processTextLine(line: string): { text: string; imageCount: number } {
  const figures = stripFigures(line);
  let text = figures.text;

  text = text.replace(HTML_ANCHOR_RE, (_match, inner: string) => inner);
  text = text.replace(HTML_TAG_RE, "");

  text = text.replace(MD_LINK_RE, (_match, linkText: string) => linkText);

  text = text.replace(DATA_URI_RE, "");
  text = text.replace(URL_RE, "");

  text = stripMarkdownSyntax(text);

  return { text, imageCount: figures.imageCount };
}

function isTableLine(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length === 0) return false;
  return trimmed.includes("|");
}

function countVisibleChars(text: string): number {
  const stripped = text.replace(WHITESPACE_RE, "");
  return Array.from(stripped).length;
}

export function countMarkdownVolume(markdown: string): VolumeCountResult {
  const lines = markdown.split(/\r\n|\r|\n/);

  let bodyCharCount = 0;
  let imageCount = 0;
  let codeBlockCount = 0;
  let codeBlockLineCount = 0;
  let tableCount = 0;
  let tableRowCount = 0;

  let fence: { char: string; length: number } | null = null;
  let wasTableLine = false;

  for (const rawLine of lines) {
    // 1-2. コードブロックの判定
    if (fence) {
      const closeMatch = rawLine.match(FENCE_RE);
      const trimmed = rawLine.trim();
      const isClosingFence =
        closeMatch !== null &&
        closeMatch[1][0] === fence.char &&
        closeMatch[1].length >= fence.length &&
        trimmed === closeMatch[1];
      if (isClosingFence) {
        fence = null;
      } else {
        codeBlockLineCount++;
      }
      wasTableLine = false;
      continue;
    }

    const openMatch = rawLine.match(FENCE_RE);
    if (openMatch) {
      fence = { char: openMatch[1][0], length: openMatch[1].length };
      codeBlockCount++;
      wasTableLine = false;
      continue;
    }

    // 3-4. 表の判定
    if (isTableLine(rawLine)) {
      tableRowCount++;
      if (!wasTableLine) {
        tableCount++;
      }
      wasTableLine = true;
      continue;
    }
    wasTableLine = false;

    // 5-9. 画像・HTML・リンク・URL・Markdown記法の除去
    const { text, imageCount: lineImageCount } = processTextLine(rawLine);
    imageCount += lineImageCount;

    // 10. 残ったテキストを本文文字数として数える
    bodyCharCount += countVisibleChars(text);
  }

  return {
    bodyCharCount,
    imageCount,
    codeBlockCount,
    codeBlockLineCount,
    tableCount,
    tableRowCount,
  };
}
