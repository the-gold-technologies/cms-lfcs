"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FileCode2,
  FileText,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import {
  importDocument,
  JSON_TEMPLATE,
  MARKDOWN_TEMPLATE,
  type ImportResult,
  type ImportedPost,
} from "@/lib/blogImport";

const ACCEPT = ".md,.markdown,.json,.txt";
const MAX_BYTES = 2 * 1024 * 1024;

const download = (name: string, text: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
};

const countWords = (html = "") =>
  html
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

export function BlogImportModal({
  isOpen,
  onClose,
  onApply,
}: {
  isOpen: boolean;
  onClose: () => void;
  onApply: (post: ImportedPost) => void;
}) {
  const [tab, setTab] = useState<"upload" | "paste">("upload");
  const [fileName, setFileName] = useState("");
  const [pasted, setPasted] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const reset = () => {
    setFileName("");
    setPasted("");
    setResult(null);
    setError("");
  };

  const close = () => {
    reset();
    onClose();
  };

  const parse = (text: string, name: string) => {
    try {
      setResult(importDocument(text, name));
      setError("");
    } catch (e) {
      setResult(null);
      setError((e as Error).message);
    }
  };

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.toLowerCase().split(".").pop() ?? "";
    if (!["md", "markdown", "json", "txt"].includes(ext)) {
      setResult(null);
      setFileName(file.name);
      setError("Please upload a .md, .json or .txt file.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setResult(null);
      setFileName(file.name);
      setError("The file is larger than 2MB.");
      return;
    }
    setFileName(file.name);
    parse(await file.text(), file.name);
  };

  const switchTab = (next: "upload" | "paste") => {
    setTab(next);
    reset();
  };

  const post = result?.post;
  const summary = post
    ? [
        post.title && `Title: ${post.title}`,
        post.content && `Article: about ${countWords(post.content)} words`,
        post.excerpt && "Summary",
        post.faqs?.length && `${post.faqs.length} FAQs`,
        (post.ctaHeading || post.ctaText) && "Call to action",
        (post.metaTitle || post.metaDescription || post.targetKeywords) &&
          "SEO",
        post.coverImage && "Cover image",
      ].filter(Boolean)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-hidden shadow-2xl border border-gray-100 flex flex-col">
        {/* Header */}
        <div className="flex items-start gap-4 p-6 border-b border-gray-100">
          <div className="w-12 h-12 rounded-2xl bg-[#842b46]/10 text-[#842b46] flex items-center justify-center shrink-0">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900">
              Import Blog Post from Document
            </h3>
            <p className="text-sm text-gray-500 mt-0.5">
              Upload or paste a Markdown (.md), JSON or text file to fill in the
              title, summary, article, FAQs, call to action and SEO.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Templates */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-gray-50/80 border-b border-gray-100">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Download className="w-4 h-4" />
            Download Sample Templates:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                download(
                  "lfcs-school-blog-post-template.json",
                  JSON_TEMPLATE,
                  "application/json",
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-white text-sm font-semibold text-[#842b46] hover:border-[#842b46]/40 transition-colors"
            >
              <FileCode2 className="w-4 h-4" />
              JSON Template (.json)
            </button>
            <button
              type="button"
              onClick={() =>
                download(
                  "lfcs-school-blog-post-template.md",
                  MARKDOWN_TEMPLATE,
                  "text/markdown",
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-white text-sm font-semibold text-amber-700 hover:border-amber-400 transition-colors"
            >
              <FileText className="w-4 h-4" />
              Markdown Doc (.md)
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 pt-4 pb-6 overflow-y-auto flex-1">
          <div className="flex gap-6 border-b border-gray-100 mb-5">
            {(
              [
                ["upload", "Upload File (.md, .json, .txt)", UploadCloud],
                ["paste", "Paste Document Text", ClipboardPaste],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => switchTab(key)}
                className={`inline-flex items-center gap-2 pb-3 -mb-px text-sm font-semibold border-b-2 transition-colors ${
                  tab === key
                    ? "border-[#842b46] text-[#842b46]"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {tab === "upload" ? (
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) =>
                (e.key === "Enter" || e.key === " ") &&
                inputRef.current?.click()
              }
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                readFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex flex-col items-center justify-center text-center gap-3 px-6 py-10 rounded-3xl border-2 border-dashed cursor-pointer transition-colors ${
                dragging
                  ? "border-[#842b46] bg-[#842b46]/5"
                  : "border-gray-200 bg-gray-50/60 hover:border-[#842b46]/40"
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm text-[#842b46] flex items-center justify-center">
                <UploadCloud className="w-7 h-7" />
              </div>
              <p className="font-bold text-gray-900">
                {fileName || "Click to browse or drag & drop a blog post file"}
              </p>
              <p className="text-xs text-gray-500">
                Supports .md (Markdown with frontmatter), .json and .txt files,
                up to 2MB. In Google Docs: File → Download → Markdown (.md).
              </p>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                className="hidden"
                onChange={(e) => {
                  readFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <textarea
                value={pasted}
                onChange={(e) => {
                  setPasted(e.target.value);
                  if (e.target.value.trim()) parse(e.target.value, "");
                  else {
                    setResult(null);
                    setError("");
                  }
                }}
                rows={12}
                placeholder={
                  "---\ntitle: My post title\ncategory: Start a School\n---\n\n# My post title\n\nFirst paragraph…\n\n## Section heading\n\n…or paste a JSON object"
                }
                className="w-full rounded-2xl border border-gray-200 bg-gray-50/60 p-4 text-sm font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#842b46]/30 focus:border-[#842b46]/40"
              />
              <p className="text-xs text-gray-500">
                Paste Markdown (with optional frontmatter), plain text or a JSON
                object.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-5 flex items-start gap-2 p-4 rounded-2xl bg-red-50 text-sm text-red-700">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && summary.length > 0 && (
            <div className="mt-5 p-4 rounded-2xl bg-emerald-50 text-sm text-emerald-800 space-y-2">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Ready to fill in:
              </p>
              <ul className="list-disc pl-6 space-y-0.5">
                {summary.map((s) => (
                  <li key={String(s)}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {result && result.warnings.length > 0 && (
            <div className="mt-3 p-4 rounded-2xl bg-amber-50 text-sm text-amber-800 space-y-1">
              {result.warnings.map((w) => (
                <p key={w} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button
            type="button"
            onClick={close}
            className="px-6 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!post || (!post.title && !post.content)}
            onClick={() => {
              if (!post) return;
              onApply(post);
              close();
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#842b46] text-sm font-semibold text-white hover:bg-[#6a2238] transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" />
            Apply &amp; Pre-Fill Post
          </button>
        </div>
      </div>
    </div>
  );
}
