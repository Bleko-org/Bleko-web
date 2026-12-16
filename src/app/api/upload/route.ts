import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { supabaseServer } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/site";

const ALLOWED_FOLDERS = new Set([
  "bleko-gallery",
  "bleko-gallery/products",
  "bleko-gallery/categories",
  "bleko-gallery/cms",
]);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 500 });
  }

  const {
    data: { user },
  } = await (await supabaseServer()).auth.getUser();
  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  }

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return NextResponse.json(
      { error: "Cloudinary keys missing in .env.local" },
      { status: 500 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const rawFolder = (formData.get("folder") as string | null) ?? "bleko-gallery";
  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "bleko-gallery";

  if (!file) {
    return NextResponse.json({ error: "No file received" }, { status: 400 });
  }
  if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "Upload an image under 10 MB" }, { status: 400 });
  }

  try {
    const buf = Buffer.from(await file.arrayBuffer());
    const result = await new Promise<{ secure_url: string; bytes: number; format: string }>(
      (resolve, reject) =>
        cloudinary.uploader
          .upload_stream(
            {
              folder,
              format: "webp",
              quality: "auto:good",
              resource_type: "image",
            },
            (e, r) => (e || !r ? reject(e) : resolve({ secure_url: r.secure_url, bytes: r.bytes, format: r.format }))
          )
          .end(buf)
    );
    return NextResponse.json({
      url: result.secure_url,
      bytes: result.bytes,
      format: result.format,
    });
  } catch {
    return NextResponse.json(
      { error: "Cloudinary upload failed. Check your API keys." },
      { status: 500 }
    );
  }
}
