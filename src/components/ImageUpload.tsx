"use client";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";

type Props = {
  value: string[];
  onChange: (v: string[]) => void;
  maxFiles?: number;
  folder?: "bleko-gallery" | "bleko-gallery/products" | "bleko-gallery/categories" | "bleko-gallery/cms";
  maxDimension?: number;
  quality?: number;
  hint?: string;
};

/** Converts and resizes an image File to WebP in the browser before upload */
async function convertToWebP(file: File, maxDimension = 1600, quality = 0.82): Promise<File> {
  if (typeof window === "undefined") return file;
  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;
    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/webp", quality)
    );
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    // Fallback to original file; server/Cloudinary will still convert to WebP
    return file;
  }
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Reusable Cloudinary uploader: converts to WebP on client + server and returns URLs */
export default function ImageUpload({
  value,
  onChange,
  maxFiles,
  folder = "bleko-gallery/products",
  maxDimension = 1600,
  quality = 0.82,
  hint,
}: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const canAddMore = !maxFiles || value.length < maxFiles;

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    const remaining = maxFiles ? Math.max(0, maxFiles - value.length) : files.length;
    const selected = Array.from(files).slice(0, remaining);
    if (!selected.length) return;

    setBusy(true);
    const urls: string[] = [];
    let totalBytes = 0;

    for (const rawFile of selected) {
      const webpFile = await convertToWebP(rawFile, maxDimension, quality);
      const fd = new FormData();
      fd.append("file", webpFile);
      fd.append("folder", folder);

      try {
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (res.ok && json.url) {
          urls.push(json.url);
          totalBytes += Number(json.bytes || webpFile.size);
        } else {
          toast.error(`${rawFile.name}: ${json.error || "Upload failed"}`);
        }
      } catch {
        toast.error(`${rawFile.name}: Network error during upload`);
      }
    }

    if (urls.length) {
      const next = maxFiles === 1 ? [urls[0]] : [...value, ...urls];
      onChange(next);
      toast.success(
        urls.length === 1
          ? `Uploaded as WebP (${formatSize(totalBytes)})`
          : `${urls.length} images uploaded as WebP (${formatSize(totalBytes)})`
      );
    }

    setBusy(false);
    if (ref.current) ref.current.value = "";
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-3">
        {value.map((u) => (
          <div
            key={u}
            className="group relative h-24 w-24 overflow-hidden rounded-xl bg-cream ring-1 ring-maroon/10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="h-full w-full object-contain p-1" />
            <button
              type="button"
              aria-label="Remove image"
              onClick={() => onChange(value.filter((x) => x !== u))}
              className="absolute right-1 top-1 rounded-full bg-white/95 p-1 text-ink shadow-xs transition hover:bg-red-50 hover:text-red-600"
            >
              <X size={13} />
            </button>
          </div>
        ))}

        {canAddMore && (
          <button
            type="button"
            disabled={busy}
            onClick={() => ref.current?.click()}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-maroon/30 bg-cream/40 text-xs font-medium text-maroon transition hover:border-maroon hover:bg-blush/40 disabled:opacity-60"
          >
            {busy ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
            <span>{busy ? "Converting…" : "Add image"}</span>
          </button>
        )}

        <input
          ref={ref}
          type="file"
          accept="image/*"
          multiple={!maxFiles || maxFiles > 1}
          hidden
          onChange={(e) => handle(e.target.files)}
        />
      </div>
      <p className="text-[11px] text-ink/50">
        {hint ? `${hint} · ` : ""}Auto-converted to optimized WebP before uploading.
      </p>
    </div>
  );
}
