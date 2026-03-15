import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Supabase client — null when env vars are not set (falls back to localStorage).
 * Safe to use client-side: only the anon key is exposed.
 */
export const supabase = url && key ? createClient(url, key) : null;
