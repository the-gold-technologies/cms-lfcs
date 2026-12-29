import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { BlogPostForm } from "../../components/BlogPostForm";

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();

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
        title={`Edit: ${post.title}`}
        description="Update the article, cover image, call to action and SEO. Changes go live on the website when you save."
        badge={post.isPublished ? "Live" : "Draft"}
      />

      <BlogPostForm initialData={JSON.parse(JSON.stringify(post))} isEdit />
    </div>
  );
}
