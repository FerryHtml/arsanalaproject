import { DefaultSession } from "next-auth";
declare module "next-auth" {
  interface Session { user: { id: string; role: "ADMIN" | "CUSTOMER"; sessionVersion: number } & DefaultSession["user"] }
  interface User { role: "ADMIN" | "CUSTOMER"; sessionVersion: number }
}
