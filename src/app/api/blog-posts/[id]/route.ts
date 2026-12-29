import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdminSession } from "@/lib/auth-check";
import { revalidateWebsite, WebsiteTag } from "@/lib/revalidateWebsite";
import {
  cleanupObsoleteCloudinaryAssets,
  deleteCloudinaryAsset,
  extractMediaUrls,
} from "@/lib/cloudinaryCleanup";
import { isDuplicateSlug, parseBlogPost } from "@/lib/blogPosts";

type Params = { params: Promise<{ id: string }> };

const notFound = () =>
  NextResponse.json(
    { success: false, error: "Blog post not found" },
    { status: 404 },
  );

// Every uploaded image a post uses: cover, social image and the images inside the article
const mediaOf = (p: {
  coverImage: string | null;
  ogImage: string | null;
  content: string;
}) => ({
  coverImage: p.coverImage,
  ogImage: p.ogImage,
  content: p.content,
});

export async function GET(_req: Request, { params }: Params) {
  try {
    const authCheck = await checkAdminSession();
    if (!authCheck.authorized) return authCheck.response;

    const post = await prisma.blogPost.findUnique({
      where: { id: (await params).id },
    });
    if (!post) return notFound();
    return NextResponse.json({ success: true, data: post });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch blog post" },
      { status: 500 },
    );
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const authCheck = await checkAdminSession();
    if (!authCheck.authorized) return authCheck.response;

    const { id } = await params;
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return notFound();

    const parsed = parseBlogPost(await req.json());
    if (!parsed.data) {
      return NextResponse.json(
        { success: false, error: parsed.error },
        { status: 400 },
      );
    }

    const updated = await prisma.blogPost.update({
      where: { id },
      data: parsed.data,
    });

    // Images replaced, cleared or removed from the article in this save are deleted from Cloudinary
    cleanupObsoleteCloudinaryAssets(mediaOf(existing), mediaOf(updated)).catch(
      console.error,
    );

    revalidateWebsite(WebsiteTag.blogPosts);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    if (isDuplicateSlug(error)) {
      return NextResponse.json(
        { success: false, error: "Another post already uses this URL slug" },
        { status: 409 },
      );
    }
    console.error("Update blog post error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to update blog post" },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const authCheck = await checkAdminSession();
    if (!authCheck.authorized) return authCheck.response;

    const { id } = await params;
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return notFound();

    await prisma.blogPost.delete({ where: { id } });
    for (const url of extractMediaUrls(mediaOf(existing))) {
      deleteCloudinaryAsset(url).catch(console.error);
    }

    revalidateWebsite(WebsiteTag.blogPosts);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete blog post error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete blog post" },
      { status: 500 },
    );
  }
}
