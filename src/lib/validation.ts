import { z } from "zod";
export const amount = z.coerce.number().int().min(0).max(999_999_999_999);
export const positiveAmount = amount.refine(n => n > 0, "Nominal harus lebih besar dari nol");
export const text = z.string().trim().min(1, "Wajib diisi").max(300);
export const longText = z.string().trim().max(5000);
export const dateInput = z.string().refine(s => !isNaN(Date.parse(s)), "Tanggal tidak valid");
export const imageUrl = z.string().max(1000).refine(s => /^\/(?:images\/[a-zA-Z0-9._-]+|api\/uploads\/[a-z0-9]+)$/.test(s) || /^https:\/\/res\.cloudinary\.com\/[a-zA-Z0-9_/-]+/.test(s), "Gunakan foto lokal atau unggah ke Cloudinary");
export const registerSchema = z.object({ name: text.min(2), email: z.email().transform(s => s.toLowerCase()), password: z.string().min(10, "Minimal 10 karakter").max(72).regex(/[a-zA-Z]/, "Gunakan huruf dan angka").regex(/[0-9]/, "Gunakan huruf dan angka"), phone: z.string().trim().max(30).default("") });
export const bookingSchema = z.object({ packageId: text, concept: z.enum(["Modern", "Traditional", "Rustic", "Garden", "Luxury", "Minimalist", "Intimate", "Custom"]), coupleName: text.min(3), date: dateInput.refine(s => /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s).toISOString().slice(0, 10) === s && s > new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }), "Pilih tanggal yang akan datang"), location: text, eventType: text, budget: positiveAmount, notes: longText.default(""), vendorIds: z.array(text).max(15).default([]), expenses: z.array(z.object({ category: text, estimated: amount })).max(20).default([]) });
export const schemas = {
  packages: z.object({ name: text, description: longText.min(10), price: positiveAmount, image: imageUrl, active: z.boolean(), features: z.array(text).min(1).max(30) }),
  vendors: z.object({ name: text, categoryId: text, contact: text, price: positiveAmount, available: z.boolean() }),
  tasks: z.object({ eventId: text, title: text, deadline: dateInput.nullable().optional(), assignee: text, status: z.enum(["TODO", "IN_PROGRESS", "DONE"]) }),
  timelines: z.object({ eventId: text, title: text, date: dateInput, description: longText }),
  portfolio: z.object({ title: text, concept: text, image: imageUrl, location: text, description: longText, published: z.boolean(), demo: z.boolean().default(false) }),
  consultations: z.object({ subject: text, message: longText.min(5) }),
  budgetItems: z.object({ budgetId: text, category: text, estimated: amount, actual: amount }),
  settings: z.object({ businessName: text, whatsapp: z.string().regex(/^([1-9][0-9]{7,14})?$/, "Gunakan kode negara, contoh 628123456789"), email: z.union([z.email(), z.literal("")]), address: longText, bankName: z.string().max(100), bankAccount: z.string().max(50), bankHolder: z.string().max(150) }),
  profile: z.object({ name: text.min(2), phone: z.string().max(30), address: longText }),
  events: z.object({ coupleName: text, date: dateInput, location: text, concept: text, eventType: text, notes: longText })
};
