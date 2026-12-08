import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const publishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// A Supabase publishable/anon key is intended for browser use. Protect data with RLS;
// never put a service-role key in Vite environment variables.
export const supabase = url && publishableKey ? createClient(url, publishableKey) : null
export const hasSupabase = supabase !== null
