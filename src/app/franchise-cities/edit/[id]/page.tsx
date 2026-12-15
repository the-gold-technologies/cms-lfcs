import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { FranchiseCityForm } from "../../components/FranchiseCityForm";

export default async function EditFranchiseCityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const city = await prisma.franchiseCity.findUnique({ where: { id } });
  if (!city) notFound();

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto">
      <Link
        href="/franchise-cities"
        className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to City Pages</span>
      </Link>

      <PageHeader
        title={`Edit: School Franchise in ${city.city}`}
        description="Update the page content, menu listing and SEO. Changes go live on the website when you save."
        badge={city.isPublished ? "Live" : "Draft"}
      />

      <FranchiseCityForm
        initialData={JSON.parse(JSON.stringify(city))}
        isEdit
      />
    </div>
  );
}
