"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import toast from "react-hot-toast";
import { HelpCircle, Loader2 } from "lucide-react";
import type ReactQuillType from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

// Quill touches `document`, so it only loads in the browser
const ReactQuill = dynamic(
  async () => {
    const { default: RQ } = await import("react-quill-new");
    const Editor = ({
      forwardedRef,
      ...props
    }: React.ComponentProps<typeof RQ> & {
      forwardedRef: React.Ref<ReactQuillType>;
    }) => <RQ ref={forwardedRef} {...props} />;
    return Editor;
  },
  {
    ssr: false,
    loading: () => (
      <div className="h-[420px] rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
        Loading editor...
      </div>
    ),
  },
);

const FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "color",
  "background",
  "script",
  "link",
  "blockquote",
  "code-block",
  "list",
  "indent",
  "align",
  "image",
  "video",
];

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (html: string) => void;
  helperText?: string;
  tooltip?: string;
  placeholder?: string;
  /** Cloudinary folder for images inserted into the content */
  folder?: string;
}

/**
 * Article editor: normal text and H1–H6 headings, bold/italic/underline/strike, text and
 * highlight colour, sub/superscript, lists, indent, alignment, quotes, code, links, images
 * and YouTube/Vimeo videos.
 * The image button uploads to Cloudinary (auto-converted to WebP) and inserts the image where
 * the cursor is. Text pasted from Google Docs or Word keeps its headings, bold and lists.
 */
export function RichTextEditor({
  label,
  value,
  onChange,
  helperText,
  tooltip,
  placeholder = "Start writing, or paste the article from Google Docs...",
  folder = "lfcs-school/blog",
}: RichTextEditorProps) {
  const quillRef = useRef<ReactQuillType>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [uploading, setUploading] = useState(false);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, 4, 5, 6, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ color: [] }, { background: [] }],
          [{ script: "sub" }, { script: "super" }],
          [
            { list: "ordered" },
            { list: "bullet" },
            { indent: "-1" },
            { indent: "+1" },
          ],
          [{ align: [] }],
          ["blockquote", "code-block"],
          ["link", "image", "video"],
          ["clean"],
        ],
        handlers: {
          image: () => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.onchange = async () => {
              const file = input.files?.[0];
              const editor = quillRef.current?.getEditor();
              if (!file || !editor) return;
              if (file.size > 15 * 1024 * 1024) {
                toast.error("File size too large (maximum 15MB)");
                return;
              }

              const range = editor.getSelection(true);
              setUploading(true);
              const toastId = toast.loading(`Uploading ${file.name}...`);
              try {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("folder", folder);
                const res = await fetch("/api/upload", {
                  method: "POST",
                  body: formData,
                });
                const json = await res.json();
                if (!json.success || !json.url) {
                  toast.error(json.error || "Failed to upload image", {
                    id: toastId,
                  });
                  return;
                }

                const alt =
                  window.prompt(
                    "Describe this image in a few words (alt text for Google and screen readers):",
                    "",
                  ) ?? "";
                const at = range?.index ?? editor.getLength();
                editor.insertEmbed(at, "image", json.url, "user");
                // Quill keeps an image's alt attribute but has no format for setting it
                const [leaf] = editor.getLeaf(at + 1);
                const img = (leaf as { domNode?: Node } | null)?.domNode;
                if (alt.trim() && img instanceof HTMLImageElement) {
                  img.setAttribute("alt", alt.trim());
                  onChangeRef.current(editor.root.innerHTML);
                }
                editor.setSelection(at + 1, 0, "user");
                toast.success("Image added to the article", { id: toastId });
              } catch (err: any) {
                toast.error(err?.message || "Network error uploading image", {
                  id: toastId,
                });
              } finally {
                setUploading(false);
              }
            };
            input.click();
          },
        },
      },
      clipboard: { matchVisual: false },
    }),
    [folder],
  );

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-800 tracking-wide flex items-center gap-1.5">
          {label}
          {tooltip && (
            <span className="group relative flex items-center">
              <HelpCircle className="w-3.5 h-3.5 cursor-help text-slate-400 hover:text-slate-600 transition-colors" />
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[280px] px-3 py-1.5 bg-slate-900 text-white text-[11px] rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-50 normal-case font-normal text-center leading-relaxed">
                {tooltip}
              </span>
            </span>
          )}
        </label>
        {uploading && (
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#002B5C]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading image...
          </span>
        )}
      </div>
      <div className="blog-editor">
        <ReactQuill
          forwardedRef={quillRef}
          theme="snow"
          value={value}
          onChange={onChange}
          modules={modules}
          formats={FORMATS}
          placeholder={placeholder}
          useSemanticHTML={false}
        />
      </div>
      {helperText && (
        <span className="text-[11px] text-slate-500">{helperText}</span>
      )}
    </div>
  );
}
