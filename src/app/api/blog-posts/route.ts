import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdminSession } from "@/lib/auth-check";
import { revalidateWebsite, WebsiteTag } from "@/lib/revalidateWebsite";
import { isDuplicateSlug, parseBlogPost } from "@/lib/blogPosts";

export const dynamic = "force-dynamic";

const duplicateSlug = () =>
  NextResponse.json(
    { success: false, error: "Another post already uses this URL slug" },
    { status: 409 },
  );

// Admins see every post; the website only receives published ones that are already due
export async function GET() {
  try {
    const { authorized } = await checkAdminSession();
    const posts = await prisma.blogPost.findMany({
      where: authorized
        ? undefined
        : { isPublished: true, publishedAt: { lte: new Date() } },
      orderBy: { publishedAt: "desc" },
    });
    return NextResponse.json({ success: true, data: posts });
  } catch (error) {
    console.error("Blog posts fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch blog posts" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const authCheck = await checkAdminSession();
    if (!authCheck.authorized) return authCheck.response;

    const parsed = parseBlogPost(await req.json());
    if (!parsed.data) {
      return NextResponse.json(
        { success: false, error: parsed.error },
        { status: 400 },
      );
    }

    const post = await prisma.blogPost.create({ data: parsed.data });
    revalidateWebsite(WebsiteTag.blogPosts);
    return NextResponse.json({ success: true, data: post });
  } catch (error: any) {
    if (isDuplicateSlug(error)) return duplicateSlug();
    console.error("Create blog post error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to create blog post" },
      { status: 500 },
    );
  }
}
