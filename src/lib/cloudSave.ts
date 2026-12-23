// Optional Supabase Cloud Save helper.
// Automatically falls back to localStorage v4 when env keys are not set.

export type CloudSyncStatus = 'local_only' | 'synced' | 'offline_error'

const SLOT_KEY = 'roast_and_roots_slot_code'
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined

export function isCloudSaveEnabled(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
}

export function getSlotCode(): string {
  try {
    let code = localStorage.getItem(SLOT_KEY)
    if (!code) {
      code = `RR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
      localStorage.setItem(SLOT_KEY, code)
    }
    return code
  } catch {
    return 'RR-LOCAL'
  }
}

export function setSlotCode(code: string) {
  try {
    const clean = code.trim().toUpperCase().slice(0, 16)
    if (clean) localStorage.setItem(SLOT_KEY, clean)
  } catch {
    // Ignore storage errors
  }
}

export async function pushCloudSave(
  payload: unknown
): Promise<{ status: CloudSyncStatus; message: string }> {
  if (!isCloudSaveEnabled()) {
    return {
      status: 'local_only',
      message: 'Local Only — Cloud Save belum dikonfigurasi.',
    }
  }
  const slot = getSlotCode()
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/saves`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${SUPABASE_ANON_KEY!}`,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        player_id: slot,
        data: payload,
        updated_at: new Date().toISOString(),
      }),
    })
    if (!res.ok) {
      return {
        status: 'offline_error',
        message: `Offline/Error (HTTP ${res.status}) — fallback lokal aman.`,
      }
    }
    return {
      status: 'synced',
      message: `Synced ke slot ${slot}!`,
    }
  } catch {
    return {
      status: 'offline_error',
      message: 'Offline/Error — data tetap tersimpan di lokal.',
    }
  }
}
