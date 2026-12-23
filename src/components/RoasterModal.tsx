import { useEffect, useState } from 'react'
import { sound } from '../game/audio'
import {
  ROAST_LABELS,
  type RoastQuality,
  useGameStore,
} from '../store/gameStore'

// Temperature zones (0 - 100):
// 0-24: Belum matang
// 25-49: Light Roast
// 50-74: Medium Roast
// 75-88: Dark Roast
// 89-100: Burnt!
function getZone(
  temp: number,
  hasStabilizer: boolean
): RoastQuality | 'raw' | 'burnt' {
  const burntThreshold = hasStabilizer ? 94 : 88
  const rawThreshold = hasStabilizer ? 20 : 25
  if (temp < rawThreshold) return 'raw'
  if (temp < 48) return 'light'
  if (temp < 74) return 'medium'
  if (temp <= burntThreshold) return 'dark'
  return 'burnt'
}

export function RoasterModal() {
  const open = useGameStore((s) => s.roasterOpen)
  const coffeeCherries = useGameStore((s) => s.coffeeCherries)
  const roastedBeans = useGameStore((s) => s.roastedBeans)
  const hasStabilizer = useGameStore((s) => s.upgrades.stabilizer > 0)
  const roastOneCherry = useGameStore((s) => s.roastOneCherry)
  const setRoasterOpen = useGameStore((s) => s.setRoasterOpen)

  const [roasting, setRoasting] = useState(false)
  const [temp, setTemp] = useState(0)
  const [lastResult, setLastResult] = useState<string | null>(null)

  useEffect(() => {
    if (!open) {
      setRoasting(false)
      setTemp(0)
      setLastResult(null)
    }
  }, [open])

  useEffect(() => {
    if (!roasting) return
    const timer = window.setInterval(() => {
      setTemp((t) => {
        if (t >= 100) {
          setRoasting(false)
          roastOneCherry('burnt')
          setLastResult('Gosong (Burnt)! Tekan berhenti sebelum zona merah.')
          return 100
        }
        return t + 2.2
      })
    }, 45)
    return () => window.clearInterval(timer)
  }, [roasting, roastOneCherry])

  if (!open) return null

  const zone = getZone(temp, hasStabilizer)

  const handleStart = () => {
    if (coffeeCherries <= 0) return
    setTemp(0)
    setLastResult(null)
    setRoasting(true)
  }

  const handleStop = () => {
    if (!roasting) return
    setRoasting(false)
    if (zone === 'raw' || zone === 'burnt') {
      sound.playRoastFail()
      roastOneCherry('burnt')
      setLastResult(
        zone === 'raw'
          ? 'Terlalu cepat diangkat! Biji kopi gagal matang.'
          : 'Gosong (Burnt)! Hindari zona merah.'
      )
    } else {
      sound.playRoastSuccess()
      roastOneCherry(zone)
      setLastResult(`Sukses! Mendapatkan 1 ${ROAST_LABELS[zone]}.`)
    }
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="hud-panel w-full max-w-md rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#3a271d]">
              🔥 Stasiun Roaster
            </h2>
            <p className="text-xs text-[#6b4c3b]">
              Hentikan jarum di zona Light, Medium, atau Dark!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoasterOpen(false)}
            className="cursor-pointer rounded-full bg-[#6b4c3b]/15 px-2.5 py-1 text-xs font-bold hover:bg-[#6b4c3b]/25"
          >
            Tutup
          </button>
        </div>

        {/* Inventory mini bar */}
        <div className="mb-4 flex flex-wrap justify-between gap-2 rounded-2xl bg-[#6b4c3b]/10 px-3 py-2 text-xs font-semibold">
          <span>🍒 Mentah: {coffeeCherries}</span>
          <span>Light: {roastedBeans.light}</span>
          <span>Medium: {roastedBeans.medium}</span>
          <span>Dark: {roastedBeans.dark}</span>
        </div>

        {/* Temperature Bar */}
        <div className="relative mb-2 h-8 w-full overflow-hidden rounded-full border-2 border-[#4b3224]">
          <div className="flex h-full w-full text-[9px] font-bold text-[#3a271d]">
            <div className="flex h-full w-[25%] items-center justify-center bg-[#d9c7ab]">
              Mentah
            </div>
            <div className="flex h-full w-[25%] items-center justify-center bg-[#c89660]">
              Light
            </div>
            <div className="flex h-full w-[25%] items-center justify-center bg-[#8c5a32] text-[#f6eee0]">
              Medium
            </div>
            <div className="flex h-full w-[13%] items-center justify-center bg-[#52301b] text-[#f6eee0]">
              Dark
            </div>
            <div className="flex h-full w-[12%] items-center justify-center bg-[#c83e3b] text-[#f6eee0]">
              Burnt
            </div>
          </div>
          {/* Moving Needle */}
          <div
            className="absolute top-0 h-full w-1.5 -translate-x-1/2 bg-[#fff4d4] shadow-[0_0_8px_#000]"
            style={{ left: `${Math.min(100, temp)}%` }}
          />
        </div>

        <div className="mb-4 text-center text-xs font-semibold text-[#6b4c3b]">
          Suhu: {Math.round(temp)}%{' '}
          {roasting && (
            <span className="ml-1 rounded bg-[#6b4c3b]/15 px-1.5 py-0.5 uppercase">
              {zone === 'raw' ? 'Belum matang' : zone}
            </span>
          )}
        </div>

        {lastResult && (
          <div className="mb-4 rounded-xl bg-white/70 px-3 py-2 text-center text-xs font-bold text-[#3a271d]">
            {lastResult}
          </div>
        )}

        <div className="flex justify-center gap-3">
          {!roasting ? (
            <button
              type="button"
              disabled={coffeeCherries <= 0}
              onClick={handleStart}
              className="cursor-pointer rounded-xl bg-[#6b4c3b] px-5 py-2.5 text-sm font-bold text-[#f6eee0] transition hover:bg-[#563c2e] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Mulai Sangrai (1 Cherry)
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStop}
              className="cursor-pointer rounded-xl bg-[#c83e3b] px-6 py-2.5 text-sm font-bold text-[#f6eee0] shadow-md transition hover:scale-105 hover:bg-[#b03230]"
            >
              Angkat Sekarang!
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
