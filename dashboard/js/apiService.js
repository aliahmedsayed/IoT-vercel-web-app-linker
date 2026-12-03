/**
 * Smart Pocket Health Companion — Backend & Supabase API Service Client
 * Supports:
 *   1. Standard REST endpoints (/api/readings/latest, /api/readings/history)
 *   2. Native Supabase PostgREST endpoints (https://<project>.supabase.co/rest/v1/readings)
 * Implements strict timeouts, network failure handling, and concurrency protection.
 */

const ApiService = (function () {
  'use strict';

  const appCfg = window.APP_CONFIG || {};
  // Public Supabase defaults (Publishable keys are safe in browsers when RLS is enabled)
  const DEFAULT_SUPABASE_URL = 'https://rlwjofsnhszkcbzpievb.supabase.co';
  const DEFAULT_SUPABASE_KEY = 'sb_publishable_4UtUM87iGkHm1Ya6JWDiYg_K1BvoYPt';
  const DEFAULT_SUPABASE_TABLE = 'readings';

  function normalizeBaseUrl(url) {
    return (url || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
  }

  const storedUrl = localStorage.getItem('smart_pocket_api_url');
  let baseUrl = normalizeBaseUrl(
    (storedUrl && !storedUrl.includes('localhost:5000') ? storedUrl : '') ||
    appCfg.SUPABASE_URL ||
    DEFAULT_SUPABASE_URL ||
    appCfg.API_BASE_URL ||
    'http://localhost:5000'
  );
  let supabaseAnonKey = (localStorage.getItem('smart_pocket_supabase_key') || appCfg.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_KEY || '').trim();
  let supabaseTable = (localStorage.getItem('smart_pocket_supabase_table') || appCfg.SUPABASE_TABLE || DEFAULT_SUPABASE_TABLE).trim();

  let isFetching = false;
  const TIMEOUT_MS = 5000;

  function setBaseUrl(url) {
    if (!url) return;
    baseUrl = normalizeBaseUrl(url);
    localStorage.setItem('smart_pocket_api_url', baseUrl);
    console.log('[ApiService] Base URL set to:', baseUrl);
  }

  function getBaseUrl() {
    return baseUrl;
  }

  function setSupabaseConfig(key, table = 'readings') {
    supabaseAnonKey = key.trim();
    supabaseTable = table.trim();
    localStorage.setItem('smart_pocket_supabase_key', supabaseAnonKey);
    localStorage.setItem('smart_pocket_supabase_table', supabaseTable);
  }

  function isSupabase() {
    return baseUrl.includes('supabase.co');
  }

  /**
   * Safe fetch with AbortController timeout and optional Supabase auth headers
   */
  async function fetchWithTimeout(url, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const headers = {
      'Accept': 'application/json',
      ...(options.headers || {})
    };

    if (isSupabase() && supabaseAnonKey) {
      headers['apikey'] = supabaseAnonKey;
      // Legacy JWT anon keys (eyJ...) require Bearer auth; new sb_publishable_ keys only use the apikey header
      if (supabaseAnonKey.startsWith('eyJ')) {
        headers['Authorization'] = `Bearer ${supabaseAnonKey}`;
      }
    }

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const json = await response.json();
      return { success: true, data: json, status: response.status };
    } catch (err) {
      clearTimeout(timeoutId);
      const isTimeout = err.name === 'AbortError';
      return {
        success: false,
        error: isTimeout ? `Request timed out after ${TIMEOUT_MS / 1000}s` : (err.message || 'Network error'),
        isTimeout
      };
    }
  }

  /**
   * Fetches latest reading (handles both Supabase and Custom API)
   */
  async function fetchLatestReading() {
    if (isFetching) {
      return { success: false, skipped: true, error: 'Previous request still in progress' };
    }
    isFetching = true;
    try {
      if (isSupabase()) {
        // Query newest row from Supabase PostgREST with fallback ordering
        let endpoint = `${baseUrl}/rest/v1/${supabaseTable}?select=*&order=created_at.desc&limit=1`;
        let result = await fetchWithTimeout(endpoint);
        if (!result.success && result.error && (result.error.includes('created_at') || result.error.includes('400'))) {
          endpoint = `${baseUrl}/rest/v1/${supabaseTable}?select=*&order=timestamp.desc&limit=1`;
          result = await fetchWithTimeout(endpoint);
        }
        if (!result.success && result.error && result.error.includes('400')) {
          endpoint = `${baseUrl}/rest/v1/${supabaseTable}?select=*&limit=1`;
          result = await fetchWithTimeout(endpoint);
        }
        if (result.success && Array.isArray(result.data)) {
          return { success: true, data: result.data[0] || null };
        }
        return result;
      } else {
        // Standard backend endpoint
        const endpoint = `${baseUrl}/api/readings/latest`;
        return await fetchWithTimeout(endpoint);
      }
    } finally {
      isFetching = false;
    }
  }

  /**
   * Fetches historical readings (handles both Supabase and Custom API)
   */
  async function fetchHistory(limit = 30) {
    if (isSupabase()) {
      let endpoint = `${baseUrl}/rest/v1/${supabaseTable}?select=*&order=created_at.desc&limit=${encodeURIComponent(limit)}`;
      let result = await fetchWithTimeout(endpoint);
      if (!result.success && result.error && (result.error.includes('created_at') || result.error.includes('400'))) {
        endpoint = `${baseUrl}/rest/v1/${supabaseTable}?select=*&order=timestamp.desc&limit=${encodeURIComponent(limit)}`;
        result = await fetchWithTimeout(endpoint);
      }
      if (!result.success && result.error && result.error.includes('400')) {
        endpoint = `${baseUrl}/rest/v1/${supabaseTable}?select=*&limit=${encodeURIComponent(limit)}`;
        result = await fetchWithTimeout(endpoint);
      }
      if (result.success && Array.isArray(result.data)) {
        return { success: true, data: result.data.reverse() }; // ascending for chart
      }
      return result;
    } else {
      const endpoint = `${baseUrl}/api/readings/history?limit=${encodeURIComponent(limit)}`;
      return await fetchWithTimeout(endpoint);
    }
  }

  /**
   * Tests health of backend connection
   */
  async function checkHealth() {
    if (isSupabase()) {
      return await fetchWithTimeout(`${baseUrl}/rest/v1/${supabaseTable}?limit=1`);
    } else {
      return await fetchWithTimeout(`${baseUrl}/api/health`);
    }
  }

  return {
    setBaseUrl,
    getBaseUrl,
    setSupabaseConfig,
    isSupabase,
    fetchLatestReading,
    fetchHistory,
    checkHealth
  };
})();

// Export for module systems or attach to window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ApiService;
} else {
  window.ApiService = ApiService;
}
