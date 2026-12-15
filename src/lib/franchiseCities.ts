// Shared by the /api/franchise-cities routes (route files may only export handlers).
// A "franchise city" is a "School Franchise in <City>" landing page on the website at
// /school-franchise/<slug>, listed under Start a School in the header menu.

export type FranchiseSection = {
  heading: string;
  body: string;
  bullets: string[];
  after: string;
};
export type FranchiseFaq = { q: string; a: string };

export type FranchiseCityInput = {
  slug: string;
  city: string;
  menuDescription: string;
  title: string;
  intro: string;
  heroImage: string | null;
  heroImageAlt: string | null;
  sections: FranchiseSection[];
  ctaHeading: string;
  ctaText: string;
  faqs: FranchiseFaq[];
  isPublished: boolean;
  showInMenu: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  targetKeywords: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
  ogImage: string | null;
  schema: string | null;
  // Menu position; only sent when editing
  order?: number;
};

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const optional = (v: unknown) => text(v) || null;

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Cleans a create/update request body; returns an error message for invalid input. */
export function parseFranchiseCity(
  body: any,
):
  | { data: FranchiseCityInput; error?: never }
  | { data?: never; error: string } {
  const city = text(body?.city);
  const title = text(body?.title);
  const slug = text(body?.slug) || slugify(city);

  if (!city) return { error: "City name is required" };
  if (!title) return { error: "Page title (H1) is required" };
  if (!SLUG_PATTERN.test(slug)) {
    return {
      error:
        "URL slug may only use lowercase letters, numbers and single hyphens",
    };
  }

  const schema = text(body?.schema);
  if (schema) {
    try {
      JSON.parse(schema);
    } catch {
      return { error: "Schema (JSON-LD) is not valid JSON" };
    }
  }

  const sections: FranchiseSection[] = (
    Array.isArray(body?.sections) ? body.sections : []
  )
    .map((s: any) => ({
      heading: text(s?.heading),
      body: text(s?.body),
      bullets: (Array.isArray(s?.bullets) ? s.bullets : [])
        .map(text)
        .filter(Boolean),
      after: text(s?.after),
    }))
    .filter((s: FranchiseSection) => s.heading || s.body);

  const faqs: FranchiseFaq[] = (Array.isArray(body?.faqs) ? body.faqs : [])
    .map((f: any) => ({ q: text(f?.q), a: text(f?.a) }))
    .filter((f: FranchiseFaq) => f.q && f.a);

  return {
    data: {
      slug,
      city,
      menuDescription: text(body?.menuDescription),
      title,
      intro: text(body?.intro),
      heroImage: optional(body?.heroImage),
      heroImageAlt: optional(body?.heroImageAlt),
      sections,
      ctaHeading: text(body?.ctaHeading),
      ctaText: text(body?.ctaText),
      faqs,
      isPublished: body?.isPublished !== false,
      showInMenu: body?.showInMenu !== false,
      metaTitle: optional(body?.metaTitle),
      metaDescription: optional(body?.metaDescription),
      targetKeywords: optional(body?.targetKeywords),
      canonicalUrl: optional(body?.canonicalUrl),
      noIndex: body?.noIndex === true,
      ogImage: optional(body?.ogImage),
      schema: schema || null,
      ...(Number.isInteger(body?.order) && body.order >= 0
        ? { order: body.order }
        : {}),
    },
  };
}

/** Prisma unique-constraint error (slug already used by another city page) */
export const isDuplicateSlug = (error: any) => error?.code === "P2002";
