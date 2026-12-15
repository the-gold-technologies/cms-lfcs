import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdminSession } from "@/lib/auth-check";
import { revalidateWebsite, WebsiteTag } from "@/lib/revalidateWebsite";
import {
  cleanupObsoleteCloudinaryAssets,
  deleteCloudinaryAsset,
} from "@/lib/cloudinaryCleanup";
import { isDuplicateSlug, parseFranchiseCity } from "@/lib/franchiseCities";

type Params = { params: Promise<{ id: string }> };

const notFound = () =>
  NextResponse.json(
    { success: false, error: "City page not found" },
    { status: 404 },
  );

export async function GET(_req: Request, { params }: Params) {
  try {
    const authCheck = await checkAdminSession();
    if (!authCheck.authorized) return authCheck.response;

    const city = await prisma.franchiseCity.findUnique({
      where: { id: (await params).id },
    });
    if (!city) return notFound();
    return NextResponse.json({ success: true, data: city });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch city page" },
      { status: 500 },
    );
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const authCheck = await checkAdminSession();
    if (!authCheck.authorized) return authCheck.response;

    const { id } = await params;
    const existing = await prisma.franchiseCity.findUnique({ where: { id } });
    if (!existing) return notFound();

    const parsed = parseFranchiseCity(await req.json());
    if (!parsed.data) {
      return NextResponse.json(
        { success: false, error: parsed.error },
        { status: 400 },
      );
    }

    const updated = await prisma.franchiseCity.update({
      where: { id },
      data: parsed.data,
    });

    // Images replaced or cleared in this save are removed from Cloudinary
    cleanupObsoleteCloudinaryAssets(
      { heroImage: existing.heroImage, ogImage: existing.ogImage },
      { heroImage: updated.heroImage, ogImage: updated.ogImage },
    ).catch(console.error);

    revalidateWebsite(WebsiteTag.franchiseCities);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    if (isDuplicateSlug(error)) {
      return NextResponse.json(
        {
          success: false,
          error: "Another city page already uses this URL slug",
        },
        { status: 409 },
      );
    }
    console.error("Update franchise city error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to update city page" },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const authCheck = await checkAdminSession();
    if (!authCheck.authorized) return authCheck.response;

    const { id } = await params;
    const existing = await prisma.franchiseCity.findUnique({ where: { id } });
    if (!existing) return notFound();

    await prisma.franchiseCity.delete({ where: { id } });
    for (const url of [existing.heroImage, existing.ogImage]) {
      if (url) deleteCloudinaryAsset(url).catch(console.error);
    }

    revalidateWebsite(WebsiteTag.franchiseCities);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete franchise city error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete city page" },
      { status: 500 },
    );
  }
}
