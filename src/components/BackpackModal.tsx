import { useEffect } from 'react'
import { sound } from '../game/audio'
import {
  ROAST_LABELS,
  type RoastQuality,
  SEED_LABELS,
  type SeedType,
  useGameStore,
} from '../store/gameStore'

const BUFF_DESC: Record<RoastQuality, string> = {
  light: 'Speed Boost gerak 20d',
  medium: 'Focus Surge +15 Coins pesanan berikutnya',
  dark: 'Night Owl (waktu virtual lebih pelan)',
}

export function BackpackModal() {
  const open = useGameStore((s) => s.backpackOpen)
  const seeds = useGameStore((s) => s.seeds)
  const coffeeCherries = useGameStore((s) => s.coffeeCherries)
  const roastedBeans = useGameStore((s) => s.roastedBeans)
  const activeBuff = useGameStore((s) => s.activeBuff)
  const drinkCoffee = useGameStore((s) => s.drinkCoffee)
  const setBackpackOpen = useGameStore((s) => s.setBackpackOpen)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'b' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const state = useGameStore.getState()
        if (state.shopOpen || state.roasterOpen || state.journalOpen || state.daySummaryOpen) {
          return
        }
        sound.playClick()
        setBackpackOpen(!state.backpackOpen)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setBackpackOpen])

  if (!open) return null

  const seedKeys: SeedType[] = ['arabica', 'robusta', 'liberica', 'geisha']
  const roastKeys: RoastQuality[] = ['light', 'medium', 'dark']

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="hud-panel w-full max-w-md rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#3a271d]">
              🎒 Ransel &amp; Seduhan
            </h2>
            <p className="text-xs text-[#6b4c3b]">
              Stok bibit, hasil panen, &amp; konsumsi kopi (Shortcut: B)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBackpackOpen(false)}
            className="cursor-pointer rounded-full bg-[#6b4c3b]/15 px-2.5 py-1 text-xs font-bold hover:bg-[#6b4c3b]/25"
          >
            Tutup
          </button>
        </div>

        {/* Active Buff */}
        {activeBuff && activeBuff.expiresAt > Date.now() && (
          <div className="mb-3 rounded-xl border border-[#3a6b41]/30 bg-[#768e67]/20 px-3 py-1.5 text-center text-xs font-bold text-[#2c5234]">
            ✨ Buff Aktif: {activeBuff.label}
          </div>
        )}

        {/* Seeds */}
        <div className="mb-3">
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[#6b4c3b]">
            Stok Bibit
          </div>
          <div className="grid grid-cols-2 gap-2">
            {seedKeys.map((seed) => (
              <div
                key={seed}
                className="flex items-center justify-between rounded-xl bg-white/60 px-3 py-1.5 text-xs"
              >
                <span className="font-semibold text-[#3a271d]">{SEED_LABELS[seed]}</span>
                <span className="font-bold text-[#3a6b41]">{seeds[seed]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Raw Cherries */}
        <div className="mb-3 flex items-center justify-between rounded-xl bg-[#6b4c3b]/10 px-3 py-2 text-xs font-bold">
          <span>🍒 Coffee Cherry Mentah</span>
          <span>{coffeeCherries}</span>
        </div>

        {/* Roasted Beans & Drink */}
        <div>
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[#6b4c3b]">
            Biji Sangrai (Konsumsi untuk Buff)
          </div>
          <div className="space-y-2">
            {roastKeys.map((roast) => (
              <div
                key={roast}
                className="flex items-center justify-between rounded-xl border border-[#6b4c3b]/20 bg-white/65 px-3 py-2"
              >
                <div>
                  <div className="text-xs font-bold text-[#3a271d]">
                    ☕ {ROAST_LABELS[roast]}{' '}
                    <span className="opacity-70">({roastedBeans[roast]})</span>
                  </div>
                  <div className="text-[11px] text-[#6b4c3b]">{BUFF_DESC[roast]}</div>
                </div>
                <button
                  type="button"
                  disabled={roastedBeans[roast] <= 0}
                  onClick={() => {
                    if (drinkCoffee(roast)) {
                      sound.playSip()
                      setBackpackOpen(false)
                    }
                  }}
                  className="cursor-pointer rounded-xl bg-[#6b4c3b] px-3 py-1.5 text-[11px] font-bold text-[#f6eee0] transition hover:bg-[#52392b] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Minum
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
