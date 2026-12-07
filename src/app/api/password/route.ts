import { NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import { hash } from "bcryptjs";
import nodemailer from "nodemailer";
import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, checkOrigin, HttpError, throttle } from "@/lib/security";
import { registerSchema } from "@/lib/validation";
export async function POST(req: Request) {
  try {
    checkOrigin(req);
    const { email } = z.object({ email: z.email().transform(s => s.toLowerCase()) }).parse(await req.json());
    await throttle(`reset:${email}`, 3, 30);
    if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) throw new HttpError(503, "Layanan email belum dikonfigurasi. Hubungi pengelola Arsanala.");
    const user = await db.user.findUnique({ where: { email, deletedAt: null } });
    if (user) {
      const token = randomBytes(32).toString("hex");
      await db.passwordResetToken.create({ data: { tokenHash: createHash("sha256").update(token).digest("hex"), userId: user.id, expiresAt: new Date(Date.now() + 30 * 60000) } });
      const url = `${process.env.APP_URL}/reset-password?token=${token}`;
      const smtp = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_PORT === "465", auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } });
      await smtp.sendMail({ from: process.env.SMTP_FROM, to: email, subject: "Reset password Arsanala Project", text: `Buka tautan berikut untuk mengatur password baru (berlaku 30 menit): ${url}\nAbaikan jika Anda tidak meminta reset password.` });
    }
    return NextResponse.json({ message: "Jika email terdaftar, tautan reset akan dikirim ke email Anda." });
  } catch (e) { return apiError(e); }
}
export async function PATCH(req: Request) {
  try {
    checkOrigin(req);
    const data = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), password: registerSchema.shape.password }).parse(await req.json());
    const tokenHash = createHash("sha256").update(data.token).digest("hex");
    const password = await hash(data.password, 12);
    await db.$transaction(async tx => {
      const token = await tx.passwordResetToken.findUnique({ where: { tokenHash } });
      if (!token || token.expiresAt < new Date()) throw new HttpError(400, "Tautan reset tidak valid atau kedaluwarsa.");
      const consumed = await tx.passwordResetToken.deleteMany({ where: { id: token.id, expiresAt: { gt: new Date() } } });
      if (consumed.count !== 1) throw new HttpError(400, "Tautan reset sudah digunakan.");
      await tx.user.update({ where: { id: token.userId }, data: { password, sessionVersion: { increment: 1 } } });
      await tx.passwordResetToken.deleteMany({ where: { userId: token.userId } });
    });
    return NextResponse.json({ message: "Password diperbarui. Silakan masuk kembali." });
  } catch (e) { return apiError(e); }
}
