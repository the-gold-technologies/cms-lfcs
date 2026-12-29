"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Edit2,
  ExternalLink,
  EyeOff,
  ListTree,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";

type CityRow = {
  id: string;
  slug: string;
  city: string;
  title: string;
  menuDescription: string;
  isPublished: boolean;
  showInMenu: boolean;
  noIndex: boolean;
  order: number;
  sections: unknown[];
  faqs: unknown[];
  updatedAt: string;
};

const WEBSITE_URL = (
  process.env.NEXT_PUBLIC_WEBSITE_URL || "https://lfcsschools.com"
).replace(/\/$/, "");

export default function FranchiseCitiesPage() {
  const [cities, setCities] = useState<CityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/franchise-cities");
        const json = await res.json();
        if (json.success) setCities(json.data || []);
        else toast.error(json.error || "Failed to load city pages");
      } catch {
        toast.error("Failed to load city pages");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/franchise-cities/${deleteId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        toast.success("City page deleted");
        setCities((prev) => prev.filter((c) => c.id !== deleteId));
        setDeleteId(null);
      } else {
        toast.error(json.error || "Failed to delete city page");
      }
    } catch {
      toast.error("Delete operation failed");
    } finally {
      setDeleting(false);
    }
  };

  const toDelete = cities.find((c) => c.id === deleteId);

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <PageHeader
        title="School Franchise Cities"
        description="City landing pages at /school-franchise/<city>. Published cities are listed under Start a School in the website menu."
        actions={
          <Link
            href="/franchise-cities/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6a2238] text-white rounded-xl text-xs font-bold hover:bg-[#521729] transition-all shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add City Page</span>
          </Link>
        }
      />

      {loading ? (
        <div className="py-20 text-center text-gray-400 text-sm">
          Loading city pages...
        </div>
      ) : cities.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-gray-100 p-8">
          <p className="text-gray-500 text-sm">No city pages yet.</p>
          <Link
            href="/franchise-cities/create"
            className="inline-flex items-center gap-2 px-4 py-2 mt-4 bg-[#6a2238] text-white rounded-xl text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> Add First City Page
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cities.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-3xl border border-gray-100 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-rose-50 text-[#842b46] rounded-2xl">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900">
                        {c.city}
                      </h3>
                      <p className="text-[11px] text-gray-400 font-mono">
                        /school-franchise/{c.slug}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-gray-400">
                    #{c.order}
                  </span>
                </div>

                <p className="text-xs font-semibold text-gray-700 leading-snug line-clamp-2">
                  {c.title}
                </p>
                <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">
                  {c.menuDescription}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${c.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}
                  >
                    {c.isPublished ? "Live" : "Draft"}
                  </span>
                  {c.isPublished && c.showInMenu && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-[#842b46] inline-flex items-center gap-1">
                      <ListTree className="w-3 h-3" /> In menu
                    </span>
                  )}
                  {c.noIndex && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 inline-flex items-center gap-1">
                      <EyeOff className="w-3 h-3" /> No-index
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-500">
                    {c.sections?.length ?? 0} sections · {c.faqs?.length ?? 0}{" "}
                    FAQs
                  </span>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between gap-2 bg-gray-50/50 rounded-b-3xl">
                {c.isPublished ? (
                  <a
                    href={`${WEBSITE_URL}/school-franchise/${c.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-[#6a2238] font-semibold flex items-center gap-1 hover:underline"
                  >
                    View page <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-[11px] text-gray-400 font-semibold">
                    Not on website
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <Link
                    href={`/franchise-cities/edit/${c.id}`}
                    className="p-2 text-gray-500 hover:text-[#6a2238] hover:bg-white rounded-lg transition-colors"
                    aria-label={`Edit ${c.city}`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteId(c.id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                    aria-label={`Delete ${c.city}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={!!deleteId}
        title="Delete City Page"
        message={`Delete the ${toDelete?.city ?? ""} page? It will be removed from the website and menu, and its address will show "page not found". To hide it temporarily, edit it and switch it to Draft instead.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
