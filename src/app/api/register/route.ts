import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { registerSchema } from "@/lib/validation";
import { db } from "@/lib/db";
import { apiError, checkOrigin, throttle } from "@/lib/security";
export async function POST(req: Request) {
  try {
    checkOrigin(req);
    const data = registerSchema.parse(await req.json());
    await throttle(`register:${data.email}`, 4, 60);
    const password = await hash(data.password, 12);
    await db.user.create({ data: { name: data.name, email: data.email, password, profile: { create: { phone: data.phone } }, notifications: { create: { title: "Selamat datang di Arsanala", message: "Mulai perjalanan pernikahan Anda dengan memilih paket atau membuat wedding planner." } } } });
    return NextResponse.json({ message: "Akun berhasil dibuat. Silakan masuk." }, { status: 201 });
  } catch (e) { return apiError(e); }
}
