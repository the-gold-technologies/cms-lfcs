"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CalendarClock,
  Edit2,
  ExternalLink,
  EyeOff,
  FileText,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";

type PostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  category: string;
  isPublished: boolean;
  noIndex: boolean;
  publishedAt: string;
  faqs: unknown[];
};

const WEBSITE_URL = (
  process.env.NEXT_PUBLIC_WEBSITE_URL || "https://lfcsschools.com"
).replace(/\/$/, "");

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function BlogPostsPage() {
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/blog-posts");
        const json = await res.json();
        if (json.success) setPosts(json.data || []);
        else toast.error(json.error || "Failed to load blog posts");
      } catch {
        toast.error("Failed to load blog posts");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) =>
      `${p.title} ${p.category} ${p.slug}`.toLowerCase().includes(q),
    );
  }, [posts, query]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/blog-posts/${deleteId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Blog post deleted");
        setPosts((prev) => prev.filter((p) => p.id !== deleteId));
        setDeleteId(null);
      } else {
        toast.error(json.error || "Failed to delete blog post");
      }
    } catch {
      toast.error("Delete operation failed");
    } finally {
      setDeleting(false);
    }
  };

  const toDelete = posts.find((p) => p.id === deleteId);
  const now = Date.now();

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <PageHeader
        title="Blog Posts"
        description="Articles on the website at /blog/<slug>. Published posts appear on the blog page, newest first. The blog page heading is edited under Pages → Blog."
        actions={
          <Link
            href="/blog/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6a2238] text-white rounded-xl text-xs font-bold hover:bg-[#521729] transition-all shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Write New Post</span>
          </Link>
        }
      />

      {posts.length > 0 && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts by title or category"
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#6a2238] focus:ring-1 focus:ring-[#6a2238]"
          />
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-gray-400 text-sm">
          Loading blog posts...
        </div>
      ) : posts.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-gray-100 p-8">
          <p className="text-gray-500 text-sm">No blog posts yet.</p>
          <Link
            href="/blog/create"
            className="inline-flex items-center gap-2 px-4 py-2 mt-4 bg-[#6a2238] text-white rounded-xl text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> Write the First Post
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <div className="py-16 text-center text-gray-400 text-sm">
          No posts match “{query}”.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((p) => {
            const scheduled = new Date(p.publishedAt).getTime() > now;
            const live = p.isPublished && !scheduled;
            return (
              <div
                key={p.id}
                className="bg-white rounded-3xl border border-gray-100 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="aspect-[16/9] bg-rose-50 flex items-center justify-center overflow-hidden">
                    {p.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.coverImage}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FileText className="w-8 h-8 text-[#842b46]/40" />
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3 mb-2 text-[11px] font-semibold text-gray-400">
                      <span className="uppercase tracking-wider text-[#842b46]">
                        {p.category || "Uncategorised"}
                      </span>
                      <span>{formatDate(p.publishedAt)}</span>
                    </div>
                    <h3 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2">
                      {p.title}
                    </h3>
                    <p className="text-[11px] text-gray-400 font-mono mt-1 truncate">
                      /blog/{p.slug}
                    </p>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                      {p.excerpt}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${live ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}
                      >
                        {p.isPublished
                          ? scheduled
                            ? "Scheduled"
                            : "Live"
                          : "Draft"}
                      </span>
                      {p.isPublished && scheduled && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 inline-flex items-center gap-1">
                          <CalendarClock className="w-3 h-3" /> Goes live{" "}
                          {formatDate(p.publishedAt)}
                        </span>
                      )}
                      {p.noIndex && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 inline-flex items-center gap-1">
                          <EyeOff className="w-3 h-3" /> No-index
                        </span>
                      )}
                      {(p.faqs?.length ?? 0) > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-500">
                          {p.faqs.length} FAQs
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between gap-2 bg-gray-50/50">
                  {live ? (
                    <a
                      href={`${WEBSITE_URL}/blog/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[#6a2238] font-semibold flex items-center gap-1 hover:underline"
                    >
                      View post <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[11px] text-gray-400 font-semibold">
                      Not on website
                    </span>
                  )}
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/blog/edit/${p.id}`}
                      className="p-2 text-gray-500 hover:text-[#6a2238] hover:bg-white rounded-lg transition-colors"
                      aria-label={`Edit ${p.title}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteId(p.id)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                      aria-label={`Delete ${p.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={!!deleteId}
        title="Delete Blog Post"
        message={`Delete "${toDelete?.title ?? ""}"? It will be removed from the website along with the images uploaded for it, and its address will show "page not found". To hide it temporarily, edit it and switch it to Draft instead.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
