/**
 * Turns a Markdown (.md, optional frontmatter), plain-text (.txt) or JSON document into blog
 * post fields for the "Import from Document" dialog. Runs in the browser with no libraries;
 * the server still cleans the article HTML when the post is saved (sanitiseBlogHtml).
 */

export type ImportedFaq = { q: string; a: string };

export type ImportedPost = {
  title?: string;
  slug?: string;
  category?: string;
  author?: string;
  publishedAt?: string;
  isPublished?: boolean;
  excerpt?: string;
  coverImage?: string;
  coverImageAlt?: string;
  content?: string;
  ctaHeading?: string;
  ctaText?: string;
  ctaButtonText?: string;
  ctaButtonLink?: string;
  faqs?: ImportedFaq[];
  metaTitle?: string;
  metaDescription?: string;
  targetKeywords?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  ogImage?: string;
  schema?: string;
};

export type ImportResult = { post: ImportedPost; warnings: string[] };

const STRING_FIELDS = [
  "title",
  "slug",
  "category",
  "author",
  "excerpt",
  "coverImage",
  "coverImageAlt",
  "ctaHeading",
  "ctaText",
  "ctaButtonText",
  "ctaButtonLink",
  "metaTitle",
  "metaDescription",
  "targetKeywords",
  "canonicalUrl",
  "ogImage",
] as const;

// Other names people commonly use for the same fields
const ALIASES: Record<string, string> = {
  summary: "excerpt",
  description: "excerpt",
  date: "publishedAt",
  published_at: "publishedAt",
  cover: "coverImage",
  image: "coverImage",
  cover_image: "coverImage",
  coverAlt: "coverImageAlt",
  keywords: "targetKeywords",
  tags: "targetKeywords",
  seoTitle: "metaTitle",
  meta_title: "metaTitle",
  seoDescription: "metaDescription",
  meta_description: "metaDescription",
  canonical: "canonicalUrl",
  published: "isPublished",
  draft: "draft",
  body: "content",
  markdown: "content",
  contentMarkdown: "content",
  faq: "faqs",
};

const FAQ_HEADING = /^(frequently asked questions|faqs?)\b/i;

/* ----------------------------- Markdown ----------------------------- */

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const escapeAttr = (s: string) => escapeHtml(s).replace(/"/g, "&quot;");

const safeUrl = (url: string) => {
  const u = url.trim();
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u) ? u : "";
};

const MD_ESCAPE = /\\([\\`*_{}[\]()#+\-.!&>~|<])/g;

/** Bold, italic, strikethrough, code, links and images inside one line of text. */
function inline(text: string): string {
  const codes: string[] = [];
  // Backslash escapes (Google Docs writes 1\. and \& and similar): keep the character as text
  text = text.replace(MD_ESCAPE, (_, c) => {
    codes.push(escapeHtml(c));
    return `\u0000${codes.length - 1}\u0000`;
  });
  let s = text.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(`<code>${escapeHtml(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = escapeHtml(s);
  s = s.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
    (_m, alt, url) => {
      const href = safeUrl(url);
      return href
        ? `<img src="${escapeAttr(href)}" alt="${escapeAttr(alt)}">`
        : "";
    },
  );
  s = s.replace(
    /\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
    (_m, label, url) => {
      const href = safeUrl(url);
      return href ? `<a href="${escapeAttr(href)}">${label}</a>` : label;
    },
  );
  s = s
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    .replace(/~~(.+?)~~/g, "<s>$1</s>")
    .replace(/(^|[^*\w])\*(?!\s)(.+?)(?<!\s)\*(?!\w)/g, "$1<em>$2</em>")
    .replace(/(^|[^_\w])_(?!\s)(.+?)(?<!\s)_(?!\w)/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[Number(i)]);
}

/** Plain text of a line of Markdown (for titles, FAQs and the summary). */
const plain = (md: string) =>
  md
    .replace(MD_ESCAPE, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/(^|\W)[*_](\S.*?\S|\S)[*_](?=\W|$)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();

type Block =
  | { type: "heading"; level: number; md: string }
  | { type: "paragraph"; md: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; md: string }
  | { type: "code"; text: string }
  | { type: "rule" };

function toBlocks(md: string): Block[] {
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "paragraph", md: para.join(" ") });
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();

    if (!t) {
      flush();
      continue;
    }
    if (/^(```|~~~)/.test(t)) {
      flush();
      const fence = t.slice(0, 3);
      const code: string[] = [];
      while (++i < lines.length && !lines[i].trim().startsWith(fence))
        code.push(lines[i]);
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }
    const heading = t.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    if (heading) {
      flush();
      blocks.push({
        type: "heading",
        level: heading[1].length,
        md: heading[2],
      });
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) {
      flush();
      blocks.push({ type: "rule" });
      continue;
    }
    const bullet = line.match(/^\s*[-*+•●▪]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      flush();
      const ordered = !bullet;
      const last = blocks[blocks.length - 1];
      const item = (bullet || numbered)![1];
      if (last?.type === "list" && last.ordered === ordered)
        last.items.push(item);
      else blocks.push({ type: "list", ordered, items: [item] });
      continue;
    }
    if (t.startsWith(">")) {
      flush();
      const text = t.replace(/^>\s?/, "");
      const last = blocks[blocks.length - 1];
      if (last?.type === "quote") last.md += " " + text;
      else blocks.push({ type: "quote", md: text });
      continue;
    }
    // A line continuing the previous list item (indented, no marker)
    const last = blocks[blocks.length - 1];
    if (!para.length && last?.type === "list" && /^\s{2,}/.test(line)) {
      last.items[last.items.length - 1] += " " + t;
      continue;
    }
    para.push(t);
  }
  flush();
  return blocks;
}

const blockHtml = (b: Block): string => {
  switch (b.type) {
    case "heading": {
      // The post title is the page's only H1, so article headings start at H2
      const level = Math.min(Math.max(b.level, 2), 6);
      // Headings exported from Google Docs are often wrapped in ** — bold adds nothing there
      const md = b.md.replace(/^(\*\*|__)(.*)\1$/, "$2");
      return `<h${level}>${inline(md)}</h${level}>`;
    }
    case "paragraph":
      return `<p>${inline(b.md)}</p>`;
    case "list": {
      const tag = b.ordered ? "ol" : "ul";
      return `<${tag}>${b.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${tag}>`;
    }
    case "quote":
      return `<blockquote>${inline(b.md)}</blockquote>`;
    case "code":
      return `<pre>${escapeHtml(b.text)}</pre>`;
    case "rule":
      return "";
  }
};

const blockText = (b: Block): string => {
  switch (b.type) {
    case "heading":
    case "paragraph":
    case "quote":
      return plain(b.md);
    case "list":
      return b.items.map(plain).join(" ");
    case "code":
      return b.text;
    default:
      return "";
  }
};

const stripQuestionNumber = (s: string) =>
  s.replace(/^(q(uestion)?\s*\d*\s*[:.)-]\s*|\d+\s*[.)]\s*)/i, "").trim();
const stripAnswerLabel = (s: string) =>
  s.replace(/^a(nswer)?\s*[:.)-]\s*/i, "").trim();

/** Pulls a "Frequently Asked Questions" section out of the blocks into question/answer pairs. */
function extractFaqs(blocks: Block[]): {
  blocks: Block[];
  faqs: ImportedFaq[];
} {
  const start = blocks.findIndex(
    (b) => b.type === "heading" && FAQ_HEADING.test(plain(b.md)),
  );
  if (start < 0) return { blocks, faqs: [] };

  const level = (blocks[start] as { level: number }).level;
  let end = start + 1;
  while (
    end < blocks.length &&
    !(
      blocks[end].type === "heading" &&
      (blocks[end] as { level: number }).level <= level
    )
  )
    end++;
  const section = blocks.slice(start + 1, end);

  const faqs: ImportedFaq[] = [];
  let current: ImportedFaq | null = null;
  const hasSubHeadings = section.some((b) => b.type === "heading");
  for (const b of section) {
    const text = blockText(b);
    const isQuestion = hasSubHeadings
      ? b.type === "heading"
      : b.type === "paragraph" &&
        (/^q(uestion)?\s*\d*\s*[:.)-]/i.test(text) || /\?$/.test(text));
    if (isQuestion) {
      if (current?.a) faqs.push(current);
      current = { q: stripQuestionNumber(text), a: "" };
    } else if (current && text) {
      const answer = stripAnswerLabel(text);
      current.a = current.a ? `${current.a} ${answer}` : answer;
    }
  }
  if (current?.a) faqs.push(current);

  if (!faqs.length) return { blocks, faqs: [] };
  return { blocks: [...blocks.slice(0, start), ...blocks.slice(end)], faqs };
}

const shorten = (s: string, max = 300) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sentence = cut.lastIndexOf(". ");
  return sentence > 80
    ? cut.slice(0, sentence + 1)
    : cut.replace(/\s+\S*$/, "") + "…";
};

/** Article HTML plus the title, summary and FAQs found in a Markdown body. */
function fromMarkdownBody(md: string, known: ImportedPost): ImportedPost {
  let blocks = toBlocks(md);
  const out: ImportedPost = {};

  const h1 = blocks.findIndex((b) => b.type === "heading" && b.level === 1);
  if (h1 >= 0) {
    if (!known.title) out.title = plain((blocks[h1] as { md: string }).md);
    blocks = blocks.filter((_, i) => i !== h1);
  } else if (!known.title) {
    // No "# Title": a short first line without a full stop is taken as the title
    const first = blocks[0];
    if (
      first?.type === "paragraph" &&
      plain(first.md).length <= 150 &&
      !/[.:]$/.test(first.md)
    ) {
      out.title = plain(first.md);
      blocks = blocks.slice(1);
    }
  }

  const faq = extractFaqs(blocks);
  blocks = faq.blocks;
  if (faq.faqs.length && !known.faqs?.length) out.faqs = faq.faqs;

  if (!known.excerpt) {
    const p = blocks.find(
      (b) => b.type === "paragraph" && plain(b.md).length > 40,
    );
    if (p) out.excerpt = shorten(plain((p as { md: string }).md));
  }

  out.content = blocks.map(blockHtml).filter(Boolean).join("");
  return out;
}

/* ----------------------------- Fields ----------------------------- */

const toDate = (v: unknown) => {
  const s = String(v ?? "").trim();
  if (!s) return undefined;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
};

const toBool = (v: unknown) =>
  typeof v === "boolean" ? v : /^(true|yes|1)$/i.test(String(v ?? "").trim());

const normaliseFaqs = (v: unknown): ImportedFaq[] =>
  (Array.isArray(v) ? v : [])
    .map((f: any) => ({
      q: String(f?.q ?? f?.question ?? f?.title ?? "").trim(),
      a: String(f?.a ?? f?.answer ?? f?.text ?? "").trim(),
    }))
    .filter((f) => f.q && f.a);

/** Maps raw key/value pairs (frontmatter or JSON) onto post fields. */
function mapFields(
  raw: Record<string, unknown>,
  warnings: string[],
): ImportedPost {
  const post: ImportedPost = {};
  const unknown: string[] = [];
  for (const [rawKey, value] of Object.entries(raw)) {
    const key = ALIASES[rawKey] ?? rawKey;
    if (value === null || value === undefined || value === "") continue;
    if ((STRING_FIELDS as readonly string[]).includes(key)) {
      const s = Array.isArray(value) ? value.join(", ") : String(value).trim();
      if (s) (post as any)[key] = s;
    } else if (key === "publishedAt") post.publishedAt = toDate(value);
    else if (key === "isPublished") post.isPublished = toBool(value);
    else if (key === "draft") post.isPublished = !toBool(value);
    else if (key === "noIndex") post.noIndex = toBool(value);
    else if (key === "faqs") post.faqs = normaliseFaqs(value);
    else if (key === "schema")
      post.schema =
        typeof value === "string" ? value : JSON.stringify(value, null, 2);
    else if (key === "cta" && typeof value === "object") {
      const cta = value as Record<string, unknown>;
      post.ctaHeading = String(cta.heading ?? "").trim() || undefined;
      post.ctaText = String(cta.text ?? "").trim() || undefined;
      post.ctaButtonText = String(cta.buttonText ?? "").trim() || undefined;
      post.ctaButtonLink = String(cta.buttonLink ?? "").trim() || undefined;
    } else if (key !== "content") unknown.push(rawKey);
  }
  if (unknown.length)
    warnings.push(`Ignored unknown field(s): ${unknown.join(", ")}.`);
  return post;
}

/** Simple YAML frontmatter: `key: value` lines, quoted or not, plus `- item` lists. */
function parseFrontmatter(text: string): {
  data: Record<string, unknown>;
  body: string;
} {
  const m = text
    .replace(/^\uFEFF/, "")
    .match(/^---\s*\n([\s\S]*?)\n---\s*(\n|$)/);
  if (!m) return { data: {}, body: text };
  const data: Record<string, unknown> = {};
  let listKey = "";
  for (const line of m[1].split("\n")) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      (data[listKey] as string[]).push(unquote(item[1]));
      continue;
    }
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!kv) continue;
    const [, key, value] = kv;
    if (value.trim() === "") {
      data[key] = [];
      listKey = key;
    } else {
      data[key] = unquote(value);
      listKey = "";
    }
  }
  return { data, body: text.slice(m[0].length) };
}

const unquote = (v: string) => {
  const s = v.trim();
  return /^(["']).*\1$/.test(s) ? s.slice(1, -1).replace(/\\"/g, '"') : s;
};

const looksLikeHtml = (s: string) =>
  /<\/?(p|h[1-6]|ul|ol|li|strong|em|a|img|br|div)\b/i.test(s);

/* ----------------------------- Entry points ----------------------------- */

export function importFromJson(text: string): ImportResult {
  const warnings: string[] = [];
  let raw: any;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new Error(`The JSON is not valid: ${(e as Error).message}`);
  }
  if (Array.isArray(raw)) {
    if (raw.length > 1)
      warnings.push("The file has several posts; only the first was imported.");
    raw = raw[0];
  }
  if (
    raw &&
    typeof raw === "object" &&
    raw.post &&
    typeof raw.post === "object"
  )
    raw = raw.post;
  if (!raw || typeof raw !== "object")
    throw new Error("The JSON must be an object with post fields.");

  const post = mapFields(raw, warnings);
  const body = raw.content ?? raw.body ?? raw.markdown ?? raw.contentMarkdown;
  if (typeof body === "string" && body.trim()) {
    if (looksLikeHtml(body)) post.content = body.trim();
    else Object.assign(post, fromMarkdownBody(body, post), stripEmpty(post));
  }
  return { post, warnings };
}

export function importFromMarkdown(text: string): ImportResult {
  const warnings: string[] = [];
  const { data, body } = parseFrontmatter(text);
  const post = mapFields(data, warnings);
  Object.assign(post, fromMarkdownBody(body, post), stripEmpty(post));
  return { post, warnings };
}

/** Picks the reader from the file name, or from the text itself for pasted content. */
export function importDocument(text: string, fileName = ""): ImportResult {
  const ext = fileName.toLowerCase().split(".").pop();
  const trimmed = text.trim();
  if (!trimmed) throw new Error("The document is empty.");
  const result =
    ext === "json" || (!fileName && /^[[{]/.test(trimmed))
      ? importFromJson(trimmed)
      : importFromMarkdown(text);
  if (!result.post.title)
    result.warnings.push("No title found: add a `title` or a `# Heading`.");
  if (!result.post.content) result.warnings.push("No article content found.");
  return result;
}

// Fields given explicitly (frontmatter/JSON) win over ones worked out from the body
const stripEmpty = (post: ImportedPost) =>
  Object.fromEntries(
    Object.entries(post).filter(([, v]) => v !== undefined && v !== ""),
  );

/* ----------------------------- Templates ----------------------------- */

export const MARKDOWN_TEMPLATE = `---
title: "How to Start a School in India: A Complete Guide"
slug: how-to-start-a-school-in-india
category: Start a School
author: LFCS Editorial Team
publishedAt: 2027-01-15
excerpt: "A short summary shown on the blog list and under the post title (120–200 characters)."
coverImage: https://res.cloudinary.com/your-cloud/image/upload/cover.webp
coverImageAlt: School building with students in the courtyard
ctaHeading: Ready to Plan Your School?
ctaText: Talk to our team about your city, budget and goals.
ctaButtonText: Talk to Our Team
ctaButtonLink:
metaTitle: "How to Start a School in India: 2027 Guide | LFCS"
metaDescription: "Under 160 characters for search results."
targetKeywords: how to start a school in India, school setup requirements
published: true
---

# How to Start a School in India: A Complete Guide

The first paragraph is used as the summary when no excerpt is given above.

## Choose Your Board

Write normal paragraphs. Use **bold**, *italic* and [links](https://lfcsschools.com).

### Sub-point

- Bullet one
- Bullet two

1. Numbered step one
2. Numbered step two

![Image description](https://res.cloudinary.com/your-cloud/image/upload/photo.webp)

## Frequently Asked Questions

### How much land is needed?

Each question is a ### heading and its answer is the text below it. This section becomes the post's FAQs.

### How long does it take?

Usually 12 to 18 months.

## Conclusion

Closing paragraph.
`;

export const JSON_TEMPLATE = JSON.stringify(
  {
    title: "How to Start a School in India: A Complete Guide",
    slug: "how-to-start-a-school-in-india",
    category: "Start a School",
    author: "LFCS Editorial Team",
    publishedAt: "2027-01-15",
    isPublished: true,
    excerpt:
      "A short summary shown on the blog list and under the post title (120–200 characters).",
    coverImage: "https://res.cloudinary.com/your-cloud/image/upload/cover.webp",
    coverImageAlt: "School building with students in the courtyard",
    content:
      "## Choose Your Board\n\nWrite the article in Markdown (or HTML). Use **bold**, *italic* and [links](https://lfcsschools.com).\n\n- Bullet one\n- Bullet two\n\n## Conclusion\n\nClosing paragraph.",
    faqs: [
      { q: "How much land is needed?", a: "The answer to the question." },
      { q: "How long does it take?", a: "Usually 12 to 18 months." },
    ],
    ctaHeading: "Ready to Plan Your School?",
    ctaText: "Talk to our team about your city, budget and goals.",
    ctaButtonText: "Talk to Our Team",
    ctaButtonLink: "",
    metaTitle: "How to Start a School in India: 2027 Guide | LFCS",
    metaDescription: "Under 160 characters for search results.",
    targetKeywords: "how to start a school in India, school setup requirements",
    canonicalUrl: "",
    noIndex: false,
  },
  null,
  2,
);
