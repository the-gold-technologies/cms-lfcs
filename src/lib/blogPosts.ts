// Shared by the /api/blog-posts routes (route files may only export handlers).
// A blog post is an article on the website at /blog/<slug>, listed on /blog newest first.
import sanitizeHtml from "sanitize-html";
import { slugify, SLUG_PATTERN } from "@/lib/franchiseCities";

export { slugify, SLUG_PATTERN };

export type BlogFaq = { q: string; a: string };

export type BlogPostInput = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  coverImageAlt: string | null;
  category: string;
  author: string;
  publishedAt: Date;
  ctaHeading: string;
  ctaText: string;
  ctaButtonText: string;
  ctaButtonLink: string;
  faqs: BlogFaq[];
  isPublished: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  targetKeywords: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
  ogImage: string | null;
  schema: string | null;
};

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const optional = (v: unknown) => text(v) || null;

/**
 * The editor (Quill 2) writes every list as <ol><li data-list="bullet|ordered">. Regroup the
 * items into real <ul>/<ol> lists so the website gets semantic HTML; data-list is kept so the
 * editor reads the list type back when the post is edited.
 */
function normaliseLists(html: string): string {
  return html.replace(/<ol>([\s\S]*?)<\/ol>/g, (_match, inner: string) => {
    const items = inner.match(/<li\b[^>]*>[\s\S]*?<\/li>/g) ?? [];
    let out = "";
    let open: "ul" | "ol" | null = null;
    for (const item of items) {
      const tag = /data-list="ordered"/.test(item) ? "ol" : "ul";
      if (tag !== open) {
        if (open) out += `</${open}>`;
        out += `<${tag}>`;
        open = tag;
      }
      out += item;
    }
    if (open) out += `</${open}>`;
    return out;
  });
}

/**
 * Quill 2 writes a code block as <div class="ql-code-block-container"><div class="ql-code-block">
 * line</div>...</div>. Store it as a plain <pre> block, which both the website and the editor read.
 */
function normaliseCodeBlocks(html: string): string {
  return html.replace(
    /<div class="ql-code-block-container"[^>]*>([\s\S]*?)<\/div><\/div>/g,
    (_match, inner: string) => {
      const lines =
        `${inner}</div>`.match(
          /<div class="ql-code-block"[^>]*>([\s\S]*?)<\/div>/g,
        ) ?? [];
      const code = lines
        .map((line) =>
          line.replace(/^<div[^>]*>|<\/div>$/g, "").replace(/<br ?\/?>/g, ""),
        )
        .join("\n");
      return `<pre>${code}</pre>`;
    },
  );
}

const BLOCK_CLASSES = ["ql-align-*", "ql-indent-*"];
const COLOUR = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i];

/**
 * Keeps only the formatting the editor offers (headings, text styles, colours, lists, alignment,
 * quotes, code, links, images, YouTube/Vimeo videos); strips scripts, other styles and images
 * pasted as data: URLs.
 */
export function sanitiseBlogHtml(html: string): string {
  const prepared = normaliseCodeBlocks(
    html.replace(/<span class="ql-ui"[^>]*><\/span>/g, ""),
  );
  const clean = sanitizeHtml(prepared, {
    allowedTags: [
      "p",
      "br",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "sub",
      "sup",
      "span",
      "a",
      "ul",
      "ol",
      "li",
      "blockquote",
      "pre",
      "img",
      "iframe",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      iframe: ["src", "class", "frameborder", "allowfullscreen"],
      li: ["data-list", "class"],
      span: ["style"],
      "*": ["class"],
    },
    allowedClasses: {
      p: BLOCK_CLASSES,
      h1: BLOCK_CLASSES,
      h2: BLOCK_CLASSES,
      h3: BLOCK_CLASSES,
      h4: BLOCK_CLASSES,
      h5: BLOCK_CLASSES,
      h6: BLOCK_CLASSES,
      li: BLOCK_CLASSES,
      blockquote: BLOCK_CLASSES,
      iframe: ["ql-video"],
      pre: ["ql-syntax"],
    },
    allowedStyles: { span: { color: COLOUR, "background-color": COLOUR } },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https", "http"], iframe: ["https"] },
    allowedIframeHostnames: [
      "www.youtube.com",
      "youtube.com",
      "www.youtube-nocookie.com",
      "player.vimeo.com",
    ],
    allowProtocolRelative: false,
    transformTags: {
      b: "strong",
      i: "em",
      // External links open in a new tab; links inside the website stay in the same tab
      a: (tagName, attribs) => {
        const href = attribs.href || "";
        const external = /^https?:\/\//i.test(href);
        const attrs: sanitizeHtml.Attributes = external
          ? { href, target: "_blank", rel: "noopener noreferrer" }
          : { href };
        return { tagName, attribs: attrs };
      },
    },
    exclusiveFilter: (frame) =>
      (frame.tag === "img" || frame.tag === "iframe") && !frame.attribs.src,
  });
  return normaliseLists(clean)
    .replace(/<span>([\s\S]*?)<\/span>/g, "$1")
    .replace(/(<p><br ?\/?><\/p>)+$/g, "")
    .trim();
}

/** Cleans a create/update request body; returns an error message for invalid input. */
export function parseBlogPost(
  body: any,
): { data: BlogPostInput; error?: never } | { data?: never; error: string } {
  const title = text(body?.title);
  const slug = text(body?.slug) || slugify(title);

  if (!title) return { error: "Post title (H1) is required" };
  if (!SLUG_PATTERN.test(slug)) {
    return {
      error:
        "URL slug may only use lowercase letters, numbers and single hyphens",
    };
  }

  const content = sanitiseBlogHtml(
    typeof body?.content === "string" ? body.content : "",
  );
  if (
    !content.replace(/<[^>]+>/g, "").trim() &&
    !/<(img|iframe)\b/.test(content)
  ) {
    return { error: "Post content is empty" };
  }

  const publishedAt = body?.publishedAt
    ? new Date(body.publishedAt)
    : new Date();
  if (Number.isNaN(publishedAt.getTime())) {
    return { error: "Publish date is not a valid date" };
  }

  const schema = text(body?.schema);
  if (schema) {
    try {
      JSON.parse(schema);
    } catch {
      return { error: "Schema (JSON-LD) is not valid JSON" };
    }
  }

  const faqs: BlogFaq[] = (Array.isArray(body?.faqs) ? body.faqs : [])
    .map((f: any) => ({ q: text(f?.q), a: text(f?.a) }))
    .filter((f: BlogFaq) => f.q && f.a);

  return {
    data: {
      slug,
      title,
      excerpt: text(body?.excerpt),
      content,
      coverImage: optional(body?.coverImage),
      coverImageAlt: optional(body?.coverImageAlt),
      category: text(body?.category),
      author: text(body?.author),
      publishedAt,
      ctaHeading: text(body?.ctaHeading),
      ctaText: text(body?.ctaText),
      ctaButtonText: text(body?.ctaButtonText),
      ctaButtonLink: text(body?.ctaButtonLink),
      faqs,
      isPublished: body?.isPublished !== false,
      metaTitle: optional(body?.metaTitle),
      metaDescription: optional(body?.metaDescription),
      targetKeywords: optional(body?.targetKeywords),
      canonicalUrl: optional(body?.canonicalUrl),
      noIndex: body?.noIndex === true,
      ogImage: optional(body?.ogImage),
      schema: schema || null,
    },
  };
}

/** Prisma unique-constraint error (slug already used by another post) */
export const isDuplicateSlug = (error: any) => error?.code === "P2002";
