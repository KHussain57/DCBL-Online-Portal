import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import crypto from "crypto";
import { verifyToken } from "@/lib/auth";

/**
 * Hardened upload endpoint.
 *
 * Removed from the previous version: the endpoint was fully unauthenticated
 * (anyone could store files into public/uploads).
 *
 * Now:
 *  - requires a valid candidate JWT; the file is bound to the token's mobile
 *    number (client-supplied "mobile" form fields are ignored);
 *  - the declared MIME type is cross-checked against the file's magic bytes;
 *  - filenames are server-generated (mobile + timestamp + random hex), so a
 *    client-supplied name never touches the filesystem;
 *  - per-type size caps retained; verbose request logging removed (PII).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZES: Record<string, number> = {
  photograph: 100 * 1024,
  marksheet: 500 * 1024,
  payment: 300 * 1024,
};

const ALLOWED_TYPES: Record<string, { mimes: string[]; exts: string[] }> = {
  photograph: { mimes: ["image/jpeg", "image/png"], exts: ["jpg", "png"] },
  marksheet: { mimes: ["image/jpeg", "image/png", "application/pdf"], exts: ["jpg", "png", "pdf"] },
  payment: { mimes: ["image/jpeg", "image/png", "application/pdf"], exts: ["jpg", "png", "pdf"] },
};

function detectExtension(buffer: Buffer): "jpg" | "png" | "pdf" | null {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }
  if (
    buffer.length > 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }
  if (buffer.length > 4 && buffer.toString("ascii", 0, 4) === "%PDF") {
    return "pdf";
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const header = req.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    const payload = verifyToken(token);
    if (!payload || payload.role !== "candidate") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    const tokenMobile = String(payload.mobile || "").replace(/\D/g, "");
    if (!tokenMobile) {
      return NextResponse.json({ error: "Session is not linked to a mobile number." }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const type = String(formData.get("type") || "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const allowedType = ALLOWED_TYPES[type];
    if (!allowedType) {
      return NextResponse.json({ error: "Invalid upload type." }, { status: 400 });
    }
    if (!allowedType.mimes.includes(file.type)) {
      return NextResponse.json({ error: `Invalid file type: ${file.type}` }, { status: 400 });
    }

    const maxSize = MAX_SIZES[type] || 500 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ error: `File too large. Max ${Math.round(maxSize / 1024)} KB` }, { status: 400 });
    }
    if (file.size < 64) {
      return NextResponse.json({ error: "File is empty or corrupted." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detectedExt = detectExtension(buffer);
    if (!detectedExt || !allowedType.exts.includes(detectedExt)) {
      return NextResponse.json(
        { error: "File content does not match an allowed document type." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", type);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Server-generated name: client input never reaches the filesystem.
    const safeName = `${tokenMobile}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}.${detectedExt}`;
    const filePath = path.join(uploadDir, safeName);
    await writeFile(filePath, buffer, { mode: 0o644 });

    const publicUrl = `/uploads/${type}/${safeName}`;
    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: safeName,
      size: file.size,
    });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}