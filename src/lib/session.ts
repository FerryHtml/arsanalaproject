import { cache } from "react";
import { auth } from "@/auth";

/**
 * Memoizes Auth.js session lookup within a single React Server Component render
 * so layout.tsx and page.tsx share one DB verification query per navigation.
 */
export const getSession = cache(async () => auth());
