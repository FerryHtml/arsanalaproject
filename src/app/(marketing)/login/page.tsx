import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
export const metadata = { title: "Masuk" };
export default function Login() { return <Suspense><AuthForm mode="login" /></Suspense>; }
