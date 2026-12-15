import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { FranchiseCityForm } from "../components/FranchiseCityForm";

export default function CreateFranchiseCityPage() {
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
        title="Add City Page"
        description="Create a new 'School Franchise in <City>' landing page. It goes live on the website and in the Start a School menu when you save it as published."
      />

      <FranchiseCityForm />
    </div>
  );
}
