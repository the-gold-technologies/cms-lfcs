import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { BlogPostForm } from "../components/BlogPostForm";

export default function CreateBlogPostPage() {
  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Blog Posts</span>
      </Link>

      <PageHeader
        title="Write New Blog Post"
        description="Write an article for the website blog. It goes live at /blog/<slug> and on the blog list when you save it as published."
      />

      <BlogPostForm />
    </div>
  );
}
