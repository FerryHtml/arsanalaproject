import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { auth } from "@/auth";
import { db } from "./db";
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export async function requireUser(admin = false) {
  const session = await auth();
  if (!session?.user?.id) throw new HttpError(401, "Silakan masuk terlebih dahulu.");
  if (admin && session.user.role !== "ADMIN") throw new HttpError(403, "Akses admin diperlukan.");
  return session.user;
}
export function checkOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const expected = new URL(process.env.APP_URL || "http://localhost:3000").origin;
  if (!origin || origin !== expected) throw new HttpError(403, "Asal permintaan tidak valid.");
}
export async function throttle(key: string, max = 10, minutes = 15) {
  const hashed = createHash("sha256").update(key).digest("hex");
  const now = new Date();
  const expiresAt = new Date(Date.now() + minutes * 60000);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "expiresAt", "createdAt", "updatedAt")
    VALUES (${hashed}, 1, ${expiresAt}, ${now}, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."expiresAt" < ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "expiresAt" = CASE WHEN "RateLimit"."expiresAt" < ${now} THEN ${expiresAt} ELSE "RateLimit"."expiresAt" END,
      "updatedAt" = ${now}
    RETURNING "count"`;
  if (rows[0].count > max) throw new HttpError(429, "Terlalu banyak percobaan. Coba lagi nanti.");
}
export function apiError(e: unknown) {
  if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
  if (e instanceof ZodError) return NextResponse.json({ error: e.issues.map(i => `${i.path.join(".")}: ${i.message}`).join("; ") }, { status: 400 });
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") return NextResponse.json({ error: "Data sudah terdaftar atau permintaan sudah diproses." }, { status: 409 });
    if (e.code === "P2025") return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
    if (e.code === "P2034") return NextResponse.json({ error: "Data baru saja diperbarui. Silakan ulangi." }, { status: 409 });
    if (e.code === "P2003") return NextResponse.json({ error: "Data terkait tidak ditemukan atau masih digunakan." }, { status: 400 });
  }
  console.error("API error", e instanceof Error ? e.message : "Unknown error");
  return NextResponse.json({ error: "Terjadi kendala server. Silakan coba lagi." }, { status: 500 });
}
