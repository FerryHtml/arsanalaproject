"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/shared";
import { api } from "@/lib/client-api";
const formSchema = z.object({ name: z.string().optional(), email: z.string(), phone: z.string().optional(), password: z.string().optional() });
type Values = z.infer<typeof formSchema>;
export function AuthForm({ mode, adminLogin = false }: { adminLogin?: boolean; mode: "login" | "register" | "forgot" | "reset" }) {
  const router = useRouter(); const params = useSearchParams();
  const [show, setShow] = useState(false); const [error, setError] = useState(""); const [message, setMessage] = useState("");
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<Values>({ resolver: zodResolver(formSchema) });
  async function submit(data: Values) {
    setError(""); setMessage("");
    try {
      if (mode === "register") { await api("/api/register", "POST", data); toast.success("Akun berhasil dibuat. Silakan masuk."); const callback = params.get("callbackUrl");
        const loginUrl = callback?.startsWith("/") && !callback.startsWith("//") && !callback.includes("\\")
          ? `/login?callbackUrl=${encodeURIComponent(callback)}` : "/login";
        router.push(loginUrl); }
      else if (mode === "login") {
        const result = await signIn("credentials", { email: data.email, password: data.password, redirect: false });
        if (result?.error) throw new Error("Email atau kata sandi salah. Silakan coba lagi.");
        const session = await api<{ user?: { role: string } }>("/api/auth/session");
        const requested = params.get("callbackUrl");
        const safe = requested?.startsWith("/") && !requested.startsWith("//") && !requested.includes("\\");
        if (!session.user) throw new Error("Sesi masuk belum tersedia. Silakan coba lagi.");
        const home = session.user.role === "ADMIN" ? "/admin" : "/dashboard";
        const target = safe ? new URL(requested!, window.location.origin) : null;
        const allowed = target && target.origin === window.location.origin &&
          (target.pathname === home || target.pathname.startsWith(home + "/")) &&
          target.pathname !== "/admin/login";
        // Reload protected pages with the new session, even after a prefetched login redirect.
        window.location.replace(allowed ? target.href : home);
      } else if (mode === "forgot") { const result = await api<{ message: string }>("/api/password", "POST", { email: data.email }); setMessage(result.message); }
      else { const result = await api<{ message: string }>("/api/password", "PATCH", { token: params.get("token"), password: data.password }); setMessage(result.message); }
    } catch (e) { setError(e instanceof Error ? e.message : "Terjadi kendala."); }
  }
  const titles = { login: adminLogin ? "Masuk Admin" : "Masuk Pelanggan", register: "Mulai Kisah Bahagia Anda", forgot: "Lupa Password?", reset: "Buat Password Baru" };
  return <section className="auth-section"><div className="auth-image">{adminLogin ? <div><span className="eyebrow light">ARSANALA PROJECT</span><h2>Ruang kerja<br /><em>tim Arsanala</em></h2></div> : <div><span className="eyebrow light">YOUR JOURNEY TO FOREVER</span><h2>Setiap kisah cinta,<br />berhak dirayakan<br /><em>dengan indah.</em></h2><p>Rencanakan hari bahagia Anda<br />bersama Arsanala Project.</p></div>}</div><div className="auth-form"><span className="eyebrow">ARSANALA PROJECT</span><h1>{titles[mode]}</h1><p>{adminLogin ? "Masuk dengan akun admin untuk mengelola pesanan, jadwal acara, dan pembayaran." : mode === "login" ? "Masuk atau daftar untuk berkonsultasi dengan tim Arsanala." : mode === "register" ? "Satu langkah lebih dekat menuju pernikahan impian." : mode === "forgot" ? "Masukkan email untuk menerima tautan reset password." : "Gunakan minimal 10 karakter, termasuk huruf dan angka."}</p>{error && <div className="error-banner" role="alert">{error}</div>}{message ? <div className="auth-message" role="status">{message}<div className="mt-3"><Link href="/login">Kembali ke halaman masuk</Link></div></div> : <form method="post" onSubmit={handleSubmit(submit)}>{mode === "register" && <div className="form-field"><label htmlFor="name">Nama lengkap</label><input id="name" autoComplete="name" required minLength={2} maxLength={150} {...register("name")} placeholder="Nama lengkap Anda" /></div>}{mode !== "reset" && <div className="form-field"><label htmlFor="email">Alamat email</label><input id="email" type="email" autoComplete="email" required {...register("email")} placeholder="nama@email.com" /></div>}{mode === "register" && <div className="form-field"><label htmlFor="phone">Nomor WhatsApp</label><input id="phone" type="tel" autoComplete="tel" maxLength={30} {...register("phone")} placeholder="08xxxxxxxxxx" /></div>}{mode !== "forgot" && <div className="form-field"><label htmlFor="password">Password</label><div className="password-input"><input id="password" type={show ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "login" ? 1 : 10} maxLength={72} {...register("password")} placeholder={mode === "login" ? "Password Anda" : "Password baru"} aria-describedby={mode === "register" ? "password-hint" : undefined} /><button type="button" aria-label={show ? "Sembunyikan password" : "Tampilkan password"} onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{mode === "register" && <small id="password-hint">Minimal 10 karakter, termasuk huruf dan angka.</small>}{mode === "login" && <div className="auth-help"><Link href="/forgot-password">Lupa password?</Link></div>}</div>}<Button type="submit" disabled={isSubmitting}>{isSubmitting && <Spinner />}{mode === "login" ? "Masuk" : mode === "register" ? "Buat Akun" : mode === "forgot" ? "Kirim Tautan Reset" : "Simpan Password"}</Button></form>}<div className="auth-divider">{adminLogin ? <Link href="/login">Masuk sebagai pelanggan</Link> : mode === "login" ? <>Belum memiliki akun? <Link href={params.get("callbackUrl") ? `/register?callbackUrl=${encodeURIComponent(params.get("callbackUrl")!)}` : "/register"}>Daftar Sekarang</Link></> : mode === "register" ? <>Sudah memiliki akun? <Link href={params.get("callbackUrl") ? `/login?callbackUrl=${encodeURIComponent(params.get("callbackUrl")!)}` : "/login"}>Masuk</Link></> : <Link href="/login">Kembali ke halaman masuk</Link>}</div></div></section>;
}
