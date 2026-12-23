import { useGameStore } from '../store/gameStore'

export function DaySummaryModal() {
  const open = useGameStore((s) => s.daySummaryOpen)
  const day = useGameStore((s) => s.day)
  const stats = useGameStore((s) => s.dailyStats)
  const sleepToNextDay = useGameStore((s) => s.sleepToNextDay)
  const setDaySummaryOpen = useGameStore((s) => s.setDaySummaryOpen)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="hud-panel w-full max-w-sm rounded-3xl p-6 text-center">
        <div className="mb-1 text-3xl">🌙</div>
        <h2 className="text-xl font-extrabold text-[#3a271d]">
          Ringkasan Hari ke-{day}
        </h2>
        <p className="mb-4 text-xs text-[#6b4c3b]">
          Istirahat sejenak sebelum pagi berikutnya!
        </p>

        <div className="mb-5 space-y-2 rounded-2xl bg-[#6b4c3b]/10 p-3.5 text-sm">
          <div className="flex justify-between">
            <span>Coffee Cherry dipanen</span>
            <span className="font-bold">+{stats.cherriesHarvested}</span>
          </div>
          <div className="flex justify-between">
            <span>Biji kopi disangrai</span>
            <span className="font-bold">+{stats.beansRoasted}</span>
          </div>
          <div className="flex justify-between">
            <span>Pesanan NPC dilayani</span>
            <span className="font-bold">{stats.ordersServed}</span>
          </div>
          <div className="flex justify-between border-t border-[#6b4c3b]/20 pt-2 font-extrabold text-[#3a6b41]">
            <span>Coins diperoleh</span>
            <span>+{stats.coinsEarned}🪙</span>
          </div>
        </div>

        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setDaySummaryOpen(false)}
            className="cursor-pointer rounded-xl bg-[#6b4c3b]/15 px-4 py-2 text-xs font-bold hover:bg-[#6b4c3b]/25"
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={() => sleepToNextDay()}
            className="cursor-pointer rounded-xl bg-[#6b4c3b] px-5 py-2 text-xs font-bold text-[#f6eee0] transition hover:bg-[#543a2c]"
          >
            Tidur &amp; Lanjut Hari ke-{day + 1}
          </button>
        </div>
      </div>
    </div>
  )
}
