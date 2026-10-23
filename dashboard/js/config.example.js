/**
 * Smart Pocket Health Companion — Configuration Template
 * 
 * Instructions:
 * 1. Copy this file to "config.js" in the same directory (dashboard/js/config.js)
 * 2. Replace the placeholder values with your actual Supabase credentials from Amr Ramy
 * 3. config.js is automatically ignored by Git to keep your credentials private.
 */

window.APP_CONFIG = {
  // Supabase Project URL (e.g. "https://abcdefghijklm.supabase.co")
  SUPABASE_URL: "",

  // Supabase Public Anon Key (from Supabase Project Settings -> API)
  SUPABASE_ANON_KEY: "",

  // Telemetry table name created by Amr in Supabase
  SUPABASE_TABLE: "readings",

  // Fallback local server URL (if using custom server instead of Supabase)
  API_BASE_URL: "http://localhost:5000"
};
