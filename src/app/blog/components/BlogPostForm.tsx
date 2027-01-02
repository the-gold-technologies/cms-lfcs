"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ExternalLink, Plus, UploadCloud } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import { InputField } from "@/components/InputField";
import { TextAreaField } from "@/components/TextAreaField";
import { ImagePickerField } from "@/components/ImagePickerField";
import { CollapsibleCard } from "@/components/CollapsibleCard";
import { RichTextEditor } from "@/components/RichTextEditor";
import { SaveButton } from "@/components/SaveButton";
import { slugify } from "@/lib/franchiseCities";
import type { ImportedPost } from "@/lib/blogImport";
import { BlogImportModal } from "./BlogImportModal";

interface FaqItem {
  q: string;
  a: string;
}

const WEBSITE_URL = (
  process.env.NEXT_PUBLIC_WEBSITE_URL || "https://lfcsschools.com"
).replace(/\/$/, "");
const IMAGE_FOLDER = "lfcs-school/blog";

function Toggle({
  label,
  description,
  checked,
  onChange,
  onText,
  offText,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  onText: string;
  offText: string;
}) {
  return (
    <div className="flex items-center gap-8 p-5 bg-gray-50/70 rounded-3xl border border-gray-100">
      <div className="flex-1">
        <h4 className="font-bold text-gray-900 text-sm mb-1 uppercase tracking-tight">
          {label}
        </h4>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
        <span className="ml-3 text-xs sm:text-sm font-bold text-gray-700 w-20">
          {checked ? onText : offText}
        </span>
      </label>
    </div>
  );
}

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm ring-1 ring-gray-100 flex flex-col gap-6">
      <SectionHeader
        title={title}
        description={description}
        isOpen={isOpen}
        onToggle={() => setIsOpen(!isOpen)}
      />
      {isOpen && <div className="space-y-6 pt-2">{children}</div>}
    </div>
  );
}

const counter = (value: string, ideal: string) =>
  `${value.length} characters (ideal ${ideal}).`;

// Same estimate the website shows on the post (about 200 words a minute)
const readingMinutes = (html: string) => {
  const words = html
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

const today = () => new Date().toISOString().slice(0, 10);

export function BlogPostForm({
  initialData,
  isEdit = false,
}: {
  initialData?: any;
  isEdit?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  // Post details
  const [title, setTitle] = useState<string>(initialData?.title ?? "");
  const [slug, setSlug] = useState<string>(initialData?.slug ?? "");
  // New posts follow the title until the slug is edited by hand
  const [slugTouched, setSlugTouched] = useState<boolean>(isEdit);
  const [category, setCategory] = useState<string>(initialData?.category ?? "");
  const [author, setAuthor] = useState<string>(initialData?.author ?? "");
  const [publishedAt, setPublishedAt] = useState<string>(
    initialData?.publishedAt
      ? String(initialData.publishedAt).slice(0, 10)
      : today(),
  );
  const [isPublished, setIsPublished] = useState<boolean>(
    initialData?.isPublished ?? true,
  );

  // Cover & summary
  const [excerpt, setExcerpt] = useState<string>(initialData?.excerpt ?? "");
  const [coverImage, setCoverImage] = useState<string>(
    initialData?.coverImage ?? "",
  );
  const [coverImageAlt, setCoverImageAlt] = useState<string>(
    initialData?.coverImageAlt ?? "",
  );

  // Article
  const [content, setContent] = useState<string>(initialData?.content ?? "");

  // Call to action
  const [ctaHeading, setCtaHeading] = useState<string>(
    initialData?.ctaHeading ?? "",
  );
  const [ctaText, setCtaText] = useState<string>(initialData?.ctaText ?? "");
  const [ctaButtonText, setCtaButtonText] = useState<string>(
    initialData?.ctaButtonText ?? "",
  );
  const [ctaButtonLink, setCtaButtonLink] = useState<string>(
    initialData?.ctaButtonLink ?? "",
  );

  // FAQs
  const [faqs, setFaqs] = useState<FaqItem[]>(
    (Array.isArray(initialData?.faqs) ? initialData.faqs : []).map(
      (f: any) => ({
        q: f?.q ?? "",
        a: f?.a ?? "",
      }),
    ),
  );
  const [openFaqs, setOpenFaqs] = useState<number[]>([]);

  // SEO
  const [metaTitle, setMetaTitle] = useState<string>(
    initialData?.metaTitle ?? "",
  );
  const [metaDescription, setMetaDescription] = useState<string>(
    initialData?.metaDescription ?? "",
  );
  const [targetKeywords, setTargetKeywords] = useState<string>(
    initialData?.targetKeywords ?? "",
  );
  const [canonicalUrl, setCanonicalUrl] = useState<string>(
    initialData?.canonicalUrl ?? "",
  );
  const [noIndex, setNoIndex] = useState<boolean>(
    initialData?.noIndex ?? false,
  );
  const [ogImage, setOgImage] = useState<string>(initialData?.ogImage ?? "");
  const [schema, setSchema] = useState<string>(initialData?.schema ?? "");

  const [showImport, setShowImport] = useState(false);

  const postUrl = `${WEBSITE_URL}/blog/${slug || "post-url"}`;
  const isScheduled = publishedAt > today();

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  // Fills the form from an imported document; only fields the document has are changed
  const applyImport = (d: ImportedPost) => {
    const hasWork = title.trim() || content.replace(/<[^>]+>/g, "").trim();
    if (
      hasWork &&
      !window.confirm(
        "Replace the current title, article and other fields in the document with the imported ones?",
      )
    )
      return;

    if (d.title !== undefined) {
      setTitle(d.title);
      if (!slugTouched && !d.slug) setSlug(slugify(d.title));
    }
    if (d.slug) {
      setSlugTouched(true);
      setSlug(slugify(d.slug));
    }
    if (d.category !== undefined) setCategory(d.category);
    if (d.author !== undefined) setAuthor(d.author);
    if (d.publishedAt) setPublishedAt(d.publishedAt);
    if (d.isPublished !== undefined) setIsPublished(d.isPublished);
    if (d.excerpt !== undefined) setExcerpt(d.excerpt);
    if (d.coverImage !== undefined) setCoverImage(d.coverImage);
    if (d.coverImageAlt !== undefined) setCoverImageAlt(d.coverImageAlt);
    if (d.content !== undefined) setContent(d.content);
    if (d.ctaHeading !== undefined) setCtaHeading(d.ctaHeading);
    if (d.ctaText !== undefined) setCtaText(d.ctaText);
    if (d.ctaButtonText !== undefined) setCtaButtonText(d.ctaButtonText);
    if (d.ctaButtonLink !== undefined) setCtaButtonLink(d.ctaButtonLink);
    if (d.faqs?.length) {
      setFaqs(d.faqs);
      setOpenFaqs([]);
    }
    if (d.metaTitle !== undefined) setMetaTitle(d.metaTitle);
    if (d.metaDescription !== undefined) setMetaDescription(d.metaDescription);
    if (d.targetKeywords !== undefined) setTargetKeywords(d.targetKeywords);
    if (d.canonicalUrl !== undefined) setCanonicalUrl(d.canonicalUrl);
    if (d.noIndex !== undefined) setNoIndex(d.noIndex);
    if (d.ogImage !== undefined) setOgImage(d.ogImage);
    if (d.schema !== undefined) setSchema(d.schema);

    toast.success("Document imported. Check the fields, then save the post.");
  };

  const toggleIn = (list: number[], idx: number) =>
    list.includes(idx) ? list.filter((i) => i !== idx) : [...list, idx];

  const addFaq = () => {
    setFaqs((prev) => [...prev, { q: "", a: "" }]);
    setOpenFaqs((prev) => [...prev, faqs.length]);
  };
  const updateFaq = (idx: number, field: keyof FaqItem, value: string) =>
    setFaqs((prev) =>
      prev.map((f, i) => (i === idx ? { ...f, [field]: value } : f)),
    );
  const removeFaq = (idx: number) => {
    setFaqs((prev) => prev.filter((_, i) => i !== idx));
    setOpenFaqs((prev) =>
      prev.filter((i) => i !== idx).map((i) => (i > idx ? i - 1 : i)),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please fill in the Post title (H1).");
      return;
    }
    if (
      !content.replace(/<[^>]+>/g, "").trim() &&
      !/<(img|iframe)\b/.test(content)
    ) {
      toast.error("Please write the article content.");
      return;
    }
    if (schema.trim()) {
      try {
        JSON.parse(schema);
      } catch {
        toast.error("Schema (JSON-LD) is not valid JSON.");
        return;
      }
    }

    setLoading(true);
    setSaved(false);
    try {
      const res = await fetch(
        isEdit ? `/api/blog-posts/${initialData.id}` : "/api/blog-posts",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            slug,
            category,
            author,
            publishedAt,
            isPublished,
            excerpt,
            coverImage,
            coverImageAlt,
            content,
            ctaHeading,
            ctaText,
            ctaButtonText,
            ctaButtonLink,
            faqs,
            metaTitle,
            metaDescription,
            targetKeywords,
            canonicalUrl,
            noIndex,
            ogImage,
            schema,
          }),
        },
      );
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || "Failed to save blog post");
        return;
      }

      setSaved(true);
      toast.success(
        isEdit
          ? "Blog post updated successfully!"
          : "Blog post created successfully!",
      );
      router.push("/blog");
      router.refresh();
    } catch {
      toast.error("Network error while saving blog post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8 pb-12 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 bg-white rounded-3xl shadow-sm ring-1 ring-gray-100">
        <div className="flex-1">
          <h4 className="font-bold text-gray-900 text-sm">
            Have the post ready in a document?
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">
            Import a Markdown, JSON or text file to fill in the fields below,
            then check and save.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowImport(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#842b46] text-sm font-semibold text-white hover:bg-[#6a2238] transition-colors"
        >
          <UploadCloud className="w-4 h-4" />
          Import from Document
        </button>
      </div>
      <BlogImportModal
        isOpen={showImport}
        onClose={() => setShowImport(false)}
        onApply={applyImport}
      />

      {/* 1. Post details */}
      <Card
        title="1. Post Details"
        description="Title, web address, category, author and publish date."
      >
        <InputField
          label="Post Title (H1) *"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="e.g. How to Start a School in India: A Complete Guide for Entrepreneurs in 2027"
          helperText="The article's only H1, shown at the top of the post and on the blog list."
          required
        />
        <InputField
          label="URL Slug *"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(slugify(e.target.value));
          }}
          placeholder="e.g. how-to-start-a-school-in-india"
          helperText={`Post address: ${postUrl}. Keep it short; changing it later breaks links to the old address.`}
          required
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Start a School"
            helperText="Shown as a tag on the post and its card."
          />
          <InputField
            label="Author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="e.g. LFCS Editorial Team"
            helperText="Empty = Little Flower Group of Schools."
          />
          <InputField
            label="Publish Date"
            type="date"
            value={publishedAt}
            onChange={(e) => setPublishedAt(e.target.value)}
            helperText={
              isScheduled
                ? "Future date: the post goes live on that day."
                : "Shown on the post. Newest posts appear first."
            }
          />
        </div>
        <Toggle
          label="Published"
          description="Drafts are hidden from the website, the blog list and the sitemap."
          checked={isPublished}
          onChange={setIsPublished}
          onText="Live"
          offText="Draft"
        />
      </Card>

      {/* 2. Cover & summary */}
      <Card
        title="2. Cover Image & Summary"
        description="The picture and short summary shown on the blog list and at the top of the post."
      >
        <TextAreaField
          label="Summary (Excerpt)"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={3}
          placeholder="e.g. Many people dream of building a school. Few know where to begin..."
          helperText={`${counter(excerpt, "120–200")} Shown on the blog card and under the post title.`}
        />
        <ImagePickerField
          label="Cover Image"
          value={coverImage}
          onChange={setCoverImage}
          folder={IMAGE_FOLDER}
          helperText="Landscape photo, 1600×900 or larger recommended. Auto-converted to WebP."
        />
        <InputField
          label="Cover Image Alt Text"
          value={coverImageAlt}
          onChange={(e) => setCoverImageAlt(e.target.value)}
          placeholder="e.g. School building under construction in Uttar Pradesh"
          helperText="Describes the image for search engines and screen readers."
        />
      </Card>

      {/* 3. Article */}
      <Card
        title="3. Article Content"
        description="The body of the post. Use Heading 2 for main sections and Heading 3 for sub-points."
      >
        <RichTextEditor
          label="Content *"
          value={content}
          onChange={setContent}
          folder={IMAGE_FOLDER}
          tooltip="Paste straight from Google Docs: headings, bold and lists are kept."
          helperText={`About ${readingMinutes(content)} min read. Use the image button to upload pictures inside the article (WebP, max 15MB). Images pasted straight from your computer are removed on save, so upload them with the button.`}
        />
      </Card>

      {/* 4. CTA */}
      <Card
        title="4. Call to Action (Optional)"
        description="An enquiry box after the article. Leave the heading and text empty to hide it."
      >
        <InputField
          label="Heading"
          value={ctaHeading}
          onChange={(e) => setCtaHeading(e.target.value)}
          placeholder="e.g. Ready to Plan Your School?"
        />
        <TextAreaField
          label="Text"
          value={ctaText}
          onChange={(e) => setCtaText(e.target.value)}
          rows={3}
          placeholder="e.g. Talk to our team about your city, budget and goals."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Button Label"
            value={ctaButtonText}
            onChange={(e) => setCtaButtonText(e.target.value)}
            placeholder="e.g. Talk to Our Team"
            helperText="Empty = the Start a School page's button label."
          />
          <InputField
            label="Button Link"
            value={ctaButtonLink}
            onChange={(e) => setCtaButtonLink(e.target.value)}
            placeholder="e.g. /admissions"
            helperText="Empty = opens the Start a School enquiry form. Or enter a page like /admissions or /contact."
          />
        </div>
      </Card>

      {/* 5. FAQs */}
      <Card
        title="5. Frequently Asked Questions (Optional)"
        description="Shown as an accordion after the article and published as FAQ structured data for Google."
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Questions & Answers ({faqs.length})
            </h4>
            <div className="flex items-center gap-3">
              {faqs.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setOpenFaqs(openFaqs.length ? [] : faqs.map((_, i) => i))
                  }
                  className="text-[11px] font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  {openFaqs.length ? "Collapse All" : "Expand All"}
                </button>
              )}
              <button
                type="button"
                onClick={addFaq}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#842b46] bg-[#842b46]/10 hover:bg-[#842b46]/20 rounded-xl transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>
          </div>

          {faqs.length === 0 ? (
            <div
              onClick={addFaq}
              className="p-8 border-2 border-dashed border-gray-200 bg-gray-50/70 rounded-2xl text-center text-gray-400 hover:border-[#842b46] hover:text-[#842b46] transition-colors cursor-pointer text-xs font-medium flex flex-col items-center gap-2"
            >
              <Plus className="w-6 h-6 text-gray-300" />
              <span>No FAQs yet. Click to add the first question.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <CollapsibleCard
                  key={idx}
                  index={idx}
                  title={`Q${idx + 1}: ${faq.q || "Untitled Question"}`}
                  isOpen={openFaqs.includes(idx)}
                  onToggle={() => setOpenFaqs((prev) => toggleIn(prev, idx))}
                  onDelete={() => removeFaq(idx)}
                  deleteTitle="Delete FAQ"
                >
                  <InputField
                    label="Question"
                    value={faq.q}
                    onChange={(e) => updateFaq(idx, "q", e.target.value)}
                    placeholder="e.g. How much does it cost to start a school in India?"
                  />
                  <TextAreaField
                    label="Answer"
                    value={faq.a}
                    onChange={(e) => updateFaq(idx, "a", e.target.value)}
                    rows={3}
                    placeholder="e.g. It depends on your city, land and school type..."
                  />
                </CollapsibleCard>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* 6. SEO */}
      <Card
        title="6. SEO & Social Sharing"
        description="How this post appears in Google and when shared. Empty fields fall back to the post content."
      >
        <InputField
          label="Meta Title"
          value={metaTitle}
          onChange={(e) => setMetaTitle(e.target.value)}
          placeholder="e.g. How to Start a School in India (2027 Guide) | LFCS"
          helperText={`${counter(metaTitle, "50–60")} Empty = "<Post title> | <Site title>".`}
        />
        <TextAreaField
          label="Meta Description"
          value={metaDescription}
          onChange={(e) => setMetaDescription(e.target.value)}
          rows={3}
          placeholder="e.g. A step-by-step guide to starting a school in India: board, papers, land, costs and affiliation."
          helperText={`${counter(metaDescription, "140–160")} Empty = the summary.`}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Target Keywords"
            value={targetKeywords}
            onChange={(e) => setTargetKeywords(e.target.value)}
            placeholder="e.g. how to start a school in India, school affiliation process"
            helperText="Comma-separated phrases this post should rank for."
          />
          <InputField
            label="Canonical URL"
            value={canonicalUrl}
            onChange={(e) => setCanonicalUrl(e.target.value)}
            placeholder={`e.g. ${postUrl}`}
            helperText="Empty = this post's own address. Only change it to point at a preferred duplicate."
          />
        </div>
        <ImagePickerField
          label="Social Share Image (Optional)"
          value={ogImage}
          onChange={setOgImage}
          folder={IMAGE_FOLDER}
          helperText="1200×630 recommended. Empty = the cover image."
        />
        <TextAreaField
          label="Extra Schema Markup (JSON-LD, Optional)"
          value={schema}
          onChange={(e) => setSchema(e.target.value)}
          rows={5}
          placeholder='e.g. { "@context": "https://schema.org", "@type": "HowTo", ... }'
          helperText="BlogPosting, Breadcrumb and FAQ schema are generated automatically. Raw JSON only, no <script> tags."
        />
        <Toggle
          label="Index Visibility"
          description="Should search engines find and index this post?"
          checked={!noIndex}
          onChange={(v) => setNoIndex(!v)}
          onText="Index"
          offText="No-Index"
        />
      </Card>

      <div className="sticky bottom-4 z-30 p-3 bg-white/95 backdrop-blur-md rounded-2xl border border-gray-100 shadow-xl flex items-center justify-between gap-4">
        {isEdit && isPublished && !isScheduled ? (
          <a
            href={postUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 pl-2 text-xs font-semibold text-[#842b46] hover:underline"
          >
            View live post <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <p className="text-xs text-gray-500 font-medium pl-2 hidden sm:block">
            The website updates as soon as you save.
          </p>
        )}
        <SaveButton
          loading={loading}
          saved={saved}
          label={
            isEdit ? "Update Post" : isPublished ? "Publish Post" : "Save Draft"
          }
          className="w-full sm:w-auto px-10"
        />
      </div>
    </form>
  );
}
