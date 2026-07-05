# md-volume-count

Markdown原稿の「本文文字数」を、記法や装飾を除いた読者が実際に読むテキスト量として数えるCLIツールです。

## 特徴

Markdownを完全パースせず、行単位スキャナで以下を集計します。

- **本文文字数** — 段落・箇条書き・番号付きリスト・引用文・インラインコードの中身
- **図の数** — Markdown画像 `![alt](url)` とHTMLの `<img>` タグ
- **コードブロック数・総行数**
- **表の数・総行数**

以下は本文文字数から除外されます。

- Markdown記法の記号(`#`, `*`, `-`, `>` など)
- HTMLタグ(表示テキストのみ残す。`<a>` はリンクテキストのみ、`<img>` は図として扱う)
- URL(裸のURL、Markdownリンクの `(url)` 部分、HTML属性値内のURL)
- Base64画像データ(`data:image/...;base64,...`)
- コードブロックの中身(別途行数として集計)
- 表の中身(別途行数として集計)

詳しい仕様は [SPEC.md](./SPEC.md) を参照してください。

## インストール

```bash
npm install -g md-volume-count
```

## 使い方

```bash
md-volume-count article.md
```

複数ファイルの指定や、JSON出力にも対応しています。

```bash
md-volume-count article1.md article2.md
md-volume-count article.md --json
```

出力例:

```
article.md
  本文文字数: 3776
  図の数: 2
  コードブロック数: 1 (総行数: 3)
  表の数: 1 (総行数: 3)
```

## 開発

```bash
npm install
npm run build
npm test
```

## v0.1の割り切り

- Markdownを完全パースせず、行単位の正規表現ベースで判定します。
- 表判定は「`|` を含む行」という簡易的な発見的手法です。
- 複雑にネストしたHTML構造や、崩れたMarkdown記法には完全対応していません。

## License

MIT
