import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdminSession } from "@/lib/auth-check";
import { revalidateWebsite, WebsiteTag } from "@/lib/revalidateWebsite";
import { isDuplicateSlug, parseFranchiseCity } from "@/lib/franchiseCities";

export const dynamic = "force-dynamic";

// Admins see every city page; the website only receives published ones
export async function GET() {
  try {
    const { authorized } = await checkAdminSession();
    const cities = await prisma.franchiseCity.findMany({
      where: authorized ? undefined : { isPublished: true },
      orderBy: { order: "asc" },
    });
    return NextResponse.json({ success: true, data: cities });
  } catch (error) {
    console.error("Franchise cities fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch city pages" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const authCheck = await checkAdminSession();
    if (!authCheck.authorized) return authCheck.response;

    const parsed = parseFranchiseCity(await req.json());
    if (!parsed.data) {
      return NextResponse.json(
        { success: false, error: parsed.error },
        { status: 400 },
      );
    }

    const highest = await prisma.franchiseCity.aggregate({
      _max: { order: true },
    });
    const city = await prisma.franchiseCity.create({
      data: {
        ...parsed.data,
        order: parsed.data.order ?? (highest._max.order ?? 0) + 1,
      },
    });

    revalidateWebsite(WebsiteTag.franchiseCities);
    return NextResponse.json({ success: true, data: city });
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
    console.error("Create franchise city error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to create city page" },
      { status: 500 },
    );
  }
}
