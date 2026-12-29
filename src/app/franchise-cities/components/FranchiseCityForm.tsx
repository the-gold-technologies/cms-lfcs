"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowDown, ArrowUp, ExternalLink, Plus } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import { InputField } from "@/components/InputField";
import { TextAreaField } from "@/components/TextAreaField";
import { ImagePickerField } from "@/components/ImagePickerField";
import { StringListEditor } from "@/components/StringListEditor";
import { CollapsibleCard } from "@/components/CollapsibleCard";
import { SaveButton } from "@/components/SaveButton";
import { slugify } from "@/lib/franchiseCities";

interface ContentSection {
  heading: string;
  body: string;
  bullets: string[];
  after: string;
}

interface FaqItem {
  q: string;
  a: string;
}

const WEBSITE_URL = (
  process.env.NEXT_PUBLIC_WEBSITE_URL || "https://lfcsschools.com"
).replace(/\/$/, "");
const BOLD_HINT =
  "Wrap words in **double asterisks** to show them in bold (target keywords).";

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

export function FranchiseCityForm({
  initialData,
  isEdit = false,
}: {
  initialData?: any;
  isEdit?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  // Page & menu
  const [city, setCity] = useState<string>(initialData?.city ?? "");
  const [slug, setSlug] = useState<string>(initialData?.slug ?? "");
  // New pages follow the city name until the slug is edited by hand
  const [slugTouched, setSlugTouched] = useState<boolean>(isEdit);
  const [menuDescription, setMenuDescription] = useState<string>(
    initialData?.menuDescription ?? "",
  );
  const [order, setOrder] = useState<string>(String(initialData?.order ?? ""));
  const [isPublished, setIsPublished] = useState<boolean>(
    initialData?.isPublished ?? true,
  );
  const [showInMenu, setShowInMenu] = useState<boolean>(
    initialData?.showInMenu ?? true,
  );

  // Hero
  const [title, setTitle] = useState<string>(initialData?.title ?? "");
  const [intro, setIntro] = useState<string>(initialData?.intro ?? "");
  const [heroImage, setHeroImage] = useState<string>(
    initialData?.heroImage ?? "",
  );
  const [heroImageAlt, setHeroImageAlt] = useState<string>(
    initialData?.heroImageAlt ?? "",
  );

  // Content sections
  const [sections, setSections] = useState<ContentSection[]>(
    (Array.isArray(initialData?.sections) ? initialData.sections : []).map(
      (s: any) => ({
        heading: s?.heading ?? "",
        body: s?.body ?? "",
        bullets: Array.isArray(s?.bullets) ? s.bullets : [],
        after: s?.after ?? "",
      }),
    ),
  );
  const [openSections, setOpenSections] = useState<number[]>([]);

  // Call to action
  const [ctaHeading, setCtaHeading] = useState<string>(
    initialData?.ctaHeading ?? "",
  );
  const [ctaText, setCtaText] = useState<string>(initialData?.ctaText ?? "");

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

  const pageUrl = `${WEBSITE_URL}/school-franchise/${slug || "city-name"}`;

  const handleCityChange = (value: string) => {
    setCity(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  // ----- repeater helpers
  const toggleIn = (list: number[], idx: number) =>
    list.includes(idx) ? list.filter((i) => i !== idx) : [...list, idx];
  const removeIndex = (list: number[], idx: number) =>
    list.filter((i) => i !== idx).map((i) => (i > idx ? i - 1 : i));

  const addSection = () => {
    setSections((prev) => [
      ...prev,
      { heading: "", body: "", bullets: [], after: "" },
    ]);
    setOpenSections((prev) => [...prev, sections.length]);
  };
  const updateSection = <K extends keyof ContentSection>(
    idx: number,
    field: K,
    value: ContentSection[K],
  ) =>
    setSections((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    );
  const removeSection = (idx: number) => {
    setSections((prev) => prev.filter((_, i) => i !== idx));
    setOpenSections((prev) => removeIndex(prev, idx));
  };
  const moveSection = (idx: number, dir: -1 | 1) => {
    const to = idx + dir;
    if (to < 0 || to >= sections.length) return;
    setSections((prev) => {
      const copy = [...prev];
      [copy[idx], copy[to]] = [copy[to], copy[idx]];
      return copy;
    });
    setOpenSections((prev) =>
      prev.map((i) => (i === idx ? to : i === to ? idx : i)),
    );
  };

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
    setOpenFaqs((prev) => removeIndex(prev, idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !title.trim()) {
      toast.error("Please fill in the City name and Page title (H1).");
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
        isEdit
          ? `/api/franchise-cities/${initialData.id}`
          : "/api/franchise-cities",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            city,
            slug,
            menuDescription,
            title,
            intro,
            heroImage,
            heroImageAlt,
            sections,
            ctaHeading,
            ctaText,
            faqs,
            isPublished,
            showInMenu,
            metaTitle,
            metaDescription,
            targetKeywords,
            canonicalUrl,
            noIndex,
            ogImage,
            schema,
            ...(isEdit && order !== "" ? { order: Number(order) } : {}),
          }),
        },
      );
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || "Failed to save city page");
        return;
      }

      setSaved(true);
      toast.success(
        isEdit
          ? "City page updated successfully!"
          : "City page created successfully!",
      );
      router.push("/franchise-cities");
      router.refresh();
    } catch {
      toast.error("Network error while saving city page");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8 pb-12 w-full">
      {/* 1. Page & menu */}
      <Card
        title="1. Page & Menu"
        description="City name, page address and how it appears under Start a School in the header menu."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="City Name *"
            value={city}
            onChange={(e) => handleCityChange(e.target.value)}
            placeholder="e.g. Prayagraj"
            helperText="Shown in the breadcrumb and styled in script inside the page title."
            required
          />
          <InputField
            label="URL Slug *"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugify(e.target.value));
            }}
            placeholder="e.g. prayagraj"
            helperText={`Page address: ${pageUrl}. Changing it later breaks links to the old address.`}
            required
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <InputField
              label="Menu Description"
              value={menuDescription}
              onChange={(e) => setMenuDescription(e.target.value)}
              placeholder="e.g. Open a CBSE school franchise in Prayagraj"
              helperText="Short line under the city name in the Start a School dropdown and the 'Other cities' cards."
            />
          </div>
          {isEdit && (
            <InputField
              label="Menu Position"
              type="number"
              min={0}
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              placeholder="e.g. 3"
              helperText="Lower numbers appear first in the menu."
            />
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Toggle
            label="Published"
            description="Unpublished pages are hidden from the website, menu and sitemap."
            checked={isPublished}
            onChange={setIsPublished}
            onText="Live"
            offText="Draft"
          />
          <Toggle
            label="Show in Menu"
            description="List this city under Start a School in the header."
            checked={showInMenu}
            onChange={setShowInMenu}
            onText="Shown"
            offText="Hidden"
          />
        </div>
      </Card>

      {/* 2. Hero */}
      <Card
        title="2. Hero (Page Title & Intro)"
        description="The top of the page: H1 title, opening paragraphs and image."
      >
        <InputField
          label="Page Title (H1) *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. School Franchise in Prayagraj for Families Who Value Learning"
          helperText="The page's only H1. Include the city name: it is shown in the script accent font."
          required
        />
        <TextAreaField
          label="Intro Paragraphs"
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          rows={6}
          placeholder="e.g. Prayagraj is a city of learning... (leave a blank line between paragraphs)"
          helperText={`Separate paragraphs with a blank line. ${BOLD_HINT}`}
        />
        <ImagePickerField
          label="Hero Image (Optional)"
          value={heroImage}
          onChange={setHeroImage}
          folder="lfcs-school/franchise-cities"
          helperText="Leave empty to use the Start a School page's hero image. Auto-converted to WebP."
        />
        <InputField
          label="Hero Image Alt Text"
          value={heroImageAlt}
          onChange={(e) => setHeroImageAlt(e.target.value)}
          placeholder="e.g. Students at a Little Flower school in Prayagraj"
          helperText="Describes the image for search engines and screen readers."
        />
      </Card>

      {/* 3. Content sections */}
      <Card
        title="3. Content Sections (H2 blocks)"
        description="Each block is one numbered card on the page: an H2 heading with its paragraphs."
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Sections ({sections.length})
              </h4>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Shown in this order on the page.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {sections.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections(
                      openSections.length ? [] : sections.map((_, i) => i),
                    )
                  }
                  className="text-[11px] font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  {openSections.length ? "Collapse All" : "Expand All"}
                </button>
              )}
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#842b46] bg-[#842b46]/10 hover:bg-[#842b46]/20 rounded-xl transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section</span>
              </button>
            </div>
          </div>

          {sections.length === 0 ? (
            <div
              onClick={addSection}
              className="p-8 border-2 border-dashed border-gray-200 bg-gray-50/70 rounded-2xl text-center text-gray-400 hover:border-[#842b46] hover:text-[#842b46] transition-colors cursor-pointer text-xs font-medium flex flex-col items-center gap-2"
            >
              <Plus className="w-6 h-6 text-gray-300" />
              <span>No sections yet. Click to add the first H2 block.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {sections.map((s, idx) => (
                <CollapsibleCard
                  key={idx}
                  index={idx}
                  title={s.heading || "Untitled Section"}
                  subtitle={
                    s.bullets.length
                      ? `${s.bullets.length} list items`
                      : undefined
                  }
                  isOpen={openSections.includes(idx)}
                  onToggle={() =>
                    setOpenSections((prev) => toggleIn(prev, idx))
                  }
                  onDelete={() => removeSection(idx)}
                  deleteTitle="Delete Section"
                >
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-gray-500 bg-gray-50 border border-gray-200 rounded-lg hover:text-gray-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowUp className="w-3.5 h-3.5" /> Move Up
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === sections.length - 1}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-gray-500 bg-gray-50 border border-gray-200 rounded-lg hover:text-gray-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowDown className="w-3.5 h-3.5" /> Move Down
                    </button>
                  </div>
                  <InputField
                    label="Heading (H2)"
                    value={s.heading}
                    onChange={(e) =>
                      updateSection(idx, "heading", e.target.value)
                    }
                    placeholder="e.g. Open Best CBSE School Franchise in Prayagraj"
                  />
                  <TextAreaField
                    label="Paragraphs"
                    value={s.body}
                    onChange={(e) => updateSection(idx, "body", e.target.value)}
                    rows={5}
                    placeholder="e.g. Opening a CBSE school franchise means... (blank line between paragraphs)"
                    helperText={`Separate paragraphs with a blank line. ${BOLD_HINT}`}
                  />
                  <StringListEditor
                    label="Bullet List (Optional)"
                    items={s.bullets}
                    onChange={(items) => updateSection(idx, "bullets", items)}
                    placeholder="e.g. Are the costs clear?"
                    helperText="Shown as a checklist after the paragraphs."
                  />
                  <TextAreaField
                    label="Text After the List (Optional)"
                    value={s.after}
                    onChange={(e) =>
                      updateSection(idx, "after", e.target.value)
                    }
                    rows={2}
                    placeholder="e.g. The best school franchise will answer these questions with ease."
                    helperText={BOLD_HINT}
                  />
                </CollapsibleCard>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* 4. CTA */}
      <Card
        title="4. Call to Action"
        description="The enquiry box after the content. Its button opens the Start a School enquiry form."
      >
        <InputField
          label="Heading"
          value={ctaHeading}
          onChange={(e) => setCtaHeading(e.target.value)}
          placeholder="e.g. Let's Plan It Together"
        />
        <TextAreaField
          label="Text"
          value={ctaText}
          onChange={(e) => setCtaText(e.target.value)}
          rows={3}
          placeholder="e.g. Tell us your area, land and budget, and we will guide you through each step."
          helperText="The button label, contact email and image come from Pages → Start a School → Final CTA."
        />
      </Card>

      {/* 5. FAQs */}
      <Card
        title="5. Frequently Asked Questions"
        description="Shown as an accordion and published as FAQ structured data for Google."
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
                    placeholder="e.g. How much land do I need?"
                  />
                  <TextAreaField
                    label="Answer"
                    value={faq.a}
                    onChange={(e) => updateFaq(idx, "a", e.target.value)}
                    rows={3}
                    placeholder="e.g. It depends on your classes and CBSE rules..."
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
        description="How this page appears in Google and when shared. Empty fields fall back to the page content."
      >
        <InputField
          label="Meta Title"
          value={metaTitle}
          onChange={(e) => setMetaTitle(e.target.value)}
          placeholder="e.g. School Franchise in Prayagraj | Little Flower Group of Schools"
          helperText={`${counter(metaTitle, "50–60")} Empty = "<Page title> | <Site title>".`}
        />
        <TextAreaField
          label="Meta Description"
          value={metaDescription}
          onChange={(e) => setMetaDescription(e.target.value)}
          rows={3}
          placeholder="e.g. Open a CBSE school franchise in Prayagraj with Little Flower Group of Schools..."
          helperText={`${counter(metaDescription, "140–160")} Empty = the first intro paragraph.`}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Target Keywords"
            value={targetKeywords}
            onChange={(e) => setTargetKeywords(e.target.value)}
            placeholder="e.g. school franchise in Prayagraj, CBSE school franchise in Prayagraj"
            helperText="Comma-separated phrases this page should rank for."
          />
          <InputField
            label="Canonical URL"
            value={canonicalUrl}
            onChange={(e) => setCanonicalUrl(e.target.value)}
            placeholder={`e.g. ${pageUrl}`}
            helperText="Empty = this page's own address. Only change it to point at a preferred duplicate."
          />
        </div>
        <ImagePickerField
          label="Social Share Image (Optional)"
          value={ogImage}
          onChange={setOgImage}
          folder="lfcs-school/franchise-cities"
          helperText="1200×630 recommended. Empty = the hero image."
        />
        <TextAreaField
          label="Extra Schema Markup (JSON-LD, Optional)"
          value={schema}
          onChange={(e) => setSchema(e.target.value)}
          rows={5}
          placeholder='e.g. { "@context": "https://schema.org", "@type": "Service", ... }'
          helperText="WebPage, Breadcrumb and FAQ schema are generated automatically. Raw JSON only, no <script> tags."
        />
        <Toggle
          label="Index Visibility"
          description="Should search engines find and index this page?"
          checked={!noIndex}
          onChange={(v) => setNoIndex(!v)}
          onText="Index"
          offText="No-Index"
        />
      </Card>

      <div className="sticky bottom-4 z-30 p-3 bg-white/95 backdrop-blur-md rounded-2xl border border-gray-100 shadow-xl flex items-center justify-between gap-4">
        {isEdit && isPublished ? (
          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 pl-2 text-xs font-semibold text-[#842b46] hover:underline"
          >
            View live page <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <p className="text-xs text-gray-500 font-medium pl-2 hidden sm:block">
            The website updates as soon as you save.
          </p>
        )}
        <SaveButton
          loading={loading}
          saved={saved}
          label={isEdit ? "Update City Page" : "Create City Page"}
          className="w-full sm:w-auto px-10"
        />
      </div>
    </form>
  );
}
