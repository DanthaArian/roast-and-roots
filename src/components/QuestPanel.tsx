import { sound } from '../game/audio'
import { type SeedType, useGameStore } from '../store/gameStore'

interface QuestDef {
  id: string
  title: string
  progress: number
  target: number
  rewardCoins: number
  bonusSeed?: SeedType
}

export function QuestPanel() {
  const stats = useGameStore((s) => s.dailyStats)
  const claimedQuests = useGameStore((s) => s.claimedQuests)
  const claimQuest = useGameStore((s) => s.claimQuest)

  const quests: QuestDef[] = [
    {
      id: 'harvest_3',
      title: 'Panen 3 Coffee Cherry',
      progress: Math.min(3, stats.cherriesHarvested),
      target: 3,
      rewardCoins: 25,
      bonusSeed: 'arabica',
    },
    {
      id: 'roast_2',
      title: 'Sangrai 2 biji kopi tanpa gosong',
      progress: Math.min(2, stats.beansRoasted),
      target: 2,
      rewardCoins: 35,
      bonusSeed: 'robusta',
    },
    {
      id: 'serve_1',
      title: 'Layani 1 pesanan pelanggan',
      progress: Math.min(1, stats.ordersServed),
      target: 1,
      rewardCoins: 30,
    },
  ]

  return (
    <div className="space-y-2">
      {quests.map((q) => {
        const done = q.progress >= q.target
        const claimed = claimedQuests.includes(q.id)
        const pct = Math.round((q.progress / q.target) * 100)
        return (
          <div
            key={q.id}
            className="rounded-2xl border border-[#6b4c3b]/25 bg-white/60 p-3 text-xs"
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-bold text-[#3a271d]">{q.title}</span>
              <span className="text-[11px] font-semibold text-[#6b4c3b]">
                {q.progress}/{q.target}
              </span>
            </div>
            <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-[#6b4c3b]/15">
              <div
                className="h-full rounded-full bg-[#3a6b41] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#6b4c3b]">
                Hadiah: +{q.rewardCoins}🪙
                {q.bonusSeed ? ` +1 bibit ${q.bonusSeed}` : ''}
              </span>
              <button
                type="button"
                disabled={!done || claimed}
                onClick={() => {
                  if (claimQuest(q.id, q.rewardCoins, q.bonusSeed)) {
                    sound.playUpgrade()
                  }
                }}
                className="cursor-pointer rounded-lg bg-[#3a6b41] px-2.5 py-1 text-[11px] font-bold text-[#f6eee0] transition hover:bg-[#2f5835] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {claimed ? 'Diklaim ✓' : 'Klaim'}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
