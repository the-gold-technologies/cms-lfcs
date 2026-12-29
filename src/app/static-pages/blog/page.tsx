"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { BlogHeroSection } from "./components";

export default function BlogPageEditor() {
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    async function loadBlogPage() {
      try {
        const res = await fetch("/api/blog-page");
        const json = await res.json();
        if (json.success && json.data) setPageData(json.data);
      } catch (err) {
        console.error("Failed to load blog page data:", err);
      }
    }
    loadBlogPage();
  }, []);

  return (
    <section className="flex flex-col gap-8 pb-12 max-w-7xl mx-auto">
      <PageHeader
        title="Blog Page Sections"
        description="The heading of the /blog page. The posts below it are managed under Blog → All Posts, and the page's SEO under SEO Management → Page SEO."
        badge="Media Page"
        actions={
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6a2238] text-white rounded-xl text-xs font-bold hover:bg-[#521729] transition-all shadow-xs"
          >
            Manage Posts
          </Link>
        }
      />

      <BlogHeroSection initialData={pageData?.BlogHeroSection} />
    </section>
  );
}
