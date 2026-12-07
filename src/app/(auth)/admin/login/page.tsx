import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Masuk Admin" };

export default function AdminLoginPage() {
  return <main><Suspense><AuthForm mode="login" adminLogin /></Suspense></main>;
}
