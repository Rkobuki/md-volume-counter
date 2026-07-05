# md-volume-check v0.1 仕様：本文文字数の除外ルール

## 1. 基本方針

`md-volume-check` の本文文字数は、Markdown原稿中の **読者が文章として読むテキスト量** を数える。

そのため、以下は本文文字数に含めない。

* Markdown記法
* HTMLタグ
* URL
* Markdown画像記法
* Base64画像データ
* コードブロック（別で数をカウント）
* 表（別で数をカウント）


## 2. 本文文字数に含めるもの

以下は本文文字数に含める。

* 通常の段落
* 箇条書きの本文
* 番号付きリストの本文
* 引用文の本文
* インラインコードの中身

例：

```md
- これは箇条書きです。
> これは引用文です。
`useState` を使います。
```

この場合、本文文字数に含めるのは以下。

```text
これは箇条書きです。
これは引用文です。
useState を使います。
```

## 3. URLの扱い

URLは本文文字数に含めない。

```md
詳しくは https://example.com/articles/very-long-url を参照してください。
```

本文文字数に含めるのは以下。

```text
詳しくは を参照してください。
```

URL自体は本文文字数から除外する。

対象にするURL例：

```text
https://example.com
http://example.com
https://example.com/articles?id=123
```

## 4. Markdownリンクの扱い

Markdownリンクでは、リンクテキストは本文文字数に含める。
URL部分は本文文字数に含めない。

```md
[公式ドキュメント](https://example.com/very/long/url)
```

本文文字数に含めるのは以下。

```text
公式ドキュメント
```

URL部分は除外する。

## 5. Markdown画像の扱い

Markdown画像記法は、図として数える。
本文文字数には含めない。

```md
![構成図](images/architecture.png)
```

この場合、

```text
図の数: 1
```

本文文字数には、代替テキスト `構成図` も画像URLも含めない。

## 6. Base64画像の扱い

Base64画像データは本文文字数に含めない。

```md
![画像](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...)
```

この場合、

```text
図の数: 1
```

本文文字数には、以下を含めない。

* `![画像]`
* `data:image/png;base64,...`
* Base64本体

Base64画像データは非常に長くなるため、必ず本文文字数から除外する。

## 7. HTMLタグの扱い

HTMLタグは本文文字数に含めない。
タグの中に表示テキストがある場合、その表示テキストだけを本文文字数に含める。

```html
<p>これは本文です。</p>
```

本文文字数に含めるのは以下。

```text
これは本文です。
```

タグは含めない。

```text
<p>
</p>
```

## 8. HTML属性値の扱い

HTML属性値は本文文字数に含めない。

```html
<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..." alt="構成図">
```

この場合、本文文字数には含めない。
また、画像として数える。

```text
図の数: 1
```

`src` のBase64データも、`alt` の文字列も本文文字数には含めない。

## 9. HTML画像タグの扱い

HTMLの `<img>` タグは図として数える。
本文文字数には含めない。

```html
<img src="image.png" alt="構成図">
```

この場合、

```text
図の数: 1
```

本文文字数には含めない。

## 10. HTMLリンクタグの扱い

HTMLの `<a>` タグでは、タグとURL属性は除外し、表示テキストだけを本文文字数に含める。

```html
<a href="https://example.com/very/long/url">公式サイト</a>
```

本文文字数に含めるのは以下。

```text
公式サイト
```

`href` のURLは除外する。

## 11. コードブロックの扱い

コードブロックは本文文字数に含めない。
コードブロック数とコードブロック総行数として集計する。

````md
```ts
const image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...";
```
````

この場合、Base64文字列がコード内にあっても本文文字数には含めない。

## 12. 表の扱い

表は本文文字数に含めない。
表の数と表の総行数として集計する。

```md
| 項目 | 内容 |
|---|---|
| URL | https://example.com |
```

この場合、表内のURLや文字列は本文文字数に含めない。

## 13. 処理方針

v0.1では、Markdownを完全パースせず、行単位スキャナで処理する。

処理順は以下。

1. コードブロック内かどうかを判定する
2. コードブロック内なら本文文字数に含めない
3. 表行かどうかを判定する
4. 表なら本文文字数に含めない
5. 画像記法・HTML imgタグを検出して図として数える
6. HTMLタグを除去する
7. Markdownリンクはリンクテキストだけ残す
8. URLを除去する
9. Markdown記法の記号を除去する
10. 残ったテキストを本文文字数として数える

## 14. 除去対象の例

本文文字数から除去する対象。

```text
https://example.com/...
http://example.com/...
data:image/png;base64,...
![alt](image.png)
![alt](data:image/png;base64,...)
<img src="image.png" alt="...">
<img src="data:image/png;base64,...">
<p>
</p>
<a href="...">
</a>
```

## 15. v0.1の割り切り

v0.1では、HTMLを厳密にはパースしない。
単純なHTMLタグや画像タグを除去対象にする。

複雑なHTML、ネストしたタグ、不正なMarkdownは完全対応しない。
ただし、以下は必ず除外できるようにする。

* URL
* Markdown画像
* Base64画像
* HTML imgタグ
* HTMLタグ
* HTML属性値
