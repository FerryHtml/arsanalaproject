import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
export const metadata = { title: "Daftar Akun" };
export default function Register() { return <Suspense><AuthForm mode="register" /></Suspense>; }
