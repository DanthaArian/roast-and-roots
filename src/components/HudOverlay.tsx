import { sound } from '../game/audio'
import {
  formatGameTime,
  isFestivalDay,
  type ToolType,
  useGameStore,
} from '../store/gameStore'

const TOOLS: Array<{ id: ToolType; key: string; label: string; icon: string }> = [
  { id: 'plant', key: '1', label: 'Tanam', icon: '🌱' },
  { id: 'water', key: '2', label: 'Siram', icon: '💧' },
  { id: 'harvest', key: '3', label: 'Panen', icon: '🍒' },
]

export function HudOverlay() {
  const coins = useGameStore((s) => s.coins)
  const day = useGameStore((s) => s.day)
  const timeMinutes = useGameStore((s) => s.timeMinutes)
  const weather = useGameStore((s) => s.weather)
  const coffeeCherries = useGameStore((s) => s.coffeeCherries)
  const seeds = useGameStore((s) => s.seeds)
  const activeSeed = useGameStore((s) => s.activeSeed)
  const roastedBeans = useGameStore((s) => s.roastedBeans)
  const activeTool = useGameStore((s) => s.activeTool)
  const statusMessage = useGameStore((s) => s.statusMessage)
  const setActiveTool = useGameStore((s) => s.setActiveTool)
  const setActiveSeed = useGameStore((s) => s.setActiveSeed)
  const setDaySummaryOpen = useGameStore((s) => s.setDaySummaryOpen)
  const setJournalOpen = useGameStore((s) => s.setJournalOpen)
  const setBackpackOpen = useGameStore((s) => s.setBackpackOpen)
  const activeBuff = useGameStore((s) => s.activeBuff)
  const muted = useGameStore((s) => s.muted)
  const toggleMute = useGameStore((s) => s.toggleMute)

  const { clock, period } = formatGameTime(timeMinutes)
  const totalRoasted =
    roastedBeans.light + roastedBeans.medium + roastedBeans.dark
  const isLate = timeMinutes >= 540 // 15:00+

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4">
      {/* Top Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Top-Left: Coins, Day, Time, Weather */}
        <div className="hud-panel pointer-events-auto flex items-center gap-3.5 rounded-2xl px-4 py-2 text-sm">
          <div className="flex items-center gap-1.5 font-bold text-[#6b4c3b]">
            <span className="text-base">🪙</span>
            <span>{coins}</span>
          </div>
          <div className="h-5 w-px bg-[#6b4c3b]/30" />
          <div className="font-semibold">Hari {day}</div>
          <div className="h-5 w-px bg-[#6b4c3b]/30" />
          <div className="flex items-center gap-1 tabular-nums font-medium">
            <span>{period === 'Pagi' ? '🌅' : period === 'Siang' ? '☀️' : '🌇'}</span>
            <span>{clock}</span>
          </div>
          <div className="h-5 w-px bg-[#6b4c3b]/30" />
          <span className="rounded-full bg-[#6b4c3b]/10 px-2 py-0.5 text-[11px] font-semibold">
            {weather === 'rainy' ? '🌧️ Hujan' : '☀️ Cerah'}
          </span>
        </div>

        {/* Top-Right: Inventory + Sleep button */}
        <div className="hud-panel pointer-events-auto mr-1 flex items-center gap-3.5 rounded-2xl px-4.5 py-2.5 text-xs">
          <div className="flex items-center gap-1 font-bold">
            <span>🍒</span>
            <span>{coffeeCherries}</span>
          </div>
          <div className="h-4 w-px bg-[#6b4c3b]/30" />
          <div className="flex items-center gap-1 font-bold" title="Light / Medium / Dark">
            <span>☕</span>
            <span>{totalRoasted}</span>
            <span className="hidden opacity-70 sm:inline">
              ({roastedBeans.light}/{roastedBeans.medium}/{roastedBeans.dark})
            </span>
          </div>
          <div className="h-4 w-px bg-[#6b4c3b]/30" />
          <button
            type="button"
            onClick={() => {
              sound.playClick()
              setBackpackOpen(true)
            }}
            className="cursor-pointer rounded-xl bg-[#6b4c3b]/15 px-2.5 py-1 text-[11px] font-bold text-[#3a271d] transition hover:bg-[#6b4c3b]/25"
            title="Ransel & Seduhan (B)"
          >
            🎒
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick()
              setJournalOpen(true)
            }}
            className="cursor-pointer rounded-xl bg-[#6b4c3b]/15 px-2.5 py-1 text-[11px] font-bold text-[#3a271d] transition hover:bg-[#6b4c3b]/25"
            title="Buka Jurnal"
          >
            📖
          </button>
          <button
            type="button"
            onClick={() => {
              const nextMuted = !muted
              sound.setMuted(nextMuted)
              toggleMute()
              if (!nextMuted) sound.playClick()
            }}
            className="cursor-pointer rounded-xl bg-[#6b4c3b]/15 px-2 py-1 text-[11px] font-bold text-[#3a271d] transition hover:bg-[#6b4c3b]/25"
            title={muted ? 'Nyalakan Suara' : 'Bisukan Suara'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick()
              setDaySummaryOpen(true)
            }}
            className={`cursor-pointer rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
              isLate
                ? 'bg-[#6b4c3b] text-[#f6eee0] shadow-sm hover:bg-[#52392b]'
                : 'bg-[#6b4c3b]/15 text-[#3a271d] hover:bg-[#6b4c3b]/25'
            }`}
          >
            🌙 Tidur
          </button>
        </div>
      </div>

      {/* Festival Banner / Active Buff */}
      {(isFestivalDay(day) || (activeBuff && activeBuff.expiresAt > Date.now())) && (
        <div className="mx-auto flex flex-wrap justify-center gap-2">
          {isFestivalDay(day) && (
            <div className="rounded-full border border-[#c83e3b]/40 bg-[#ffe8a8]/95 px-3 py-0.5 text-[11px] font-extrabold text-[#6b4c3b] shadow-sm">
              🎉 Festival Panen! Bonus koin aktif
            </div>
          )}
          {activeBuff && activeBuff.expiresAt > Date.now() && (
            <div className="rounded-full bg-[#3a6b41]/90 px-3 py-0.5 text-[11px] font-bold text-[#f6eee0] shadow-sm">
              ✨ {activeBuff.label}
            </div>
          )}
        </div>
      )}

      {/* Bottom Row */}
      <div className="flex flex-col items-center gap-2">
        {/* Seed selector when Plant tool is active */}
        {activeTool === 'plant' && (
          <div className="hud-panel pointer-events-auto flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px]">
            <button
              type="button"
              onClick={() => setActiveSeed('arabica')}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 font-bold transition ${
                activeSeed === 'arabica'
                  ? 'bg-[#3a6b41] text-[#f6eee0]'
                  : 'text-[#3a271d] hover:bg-[#6b4c3b]/10'
              }`}
            >
              Arabica ({seeds.arabica})
            </button>
            <button
              type="button"
              onClick={() => setActiveSeed('robusta')}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 font-bold transition ${
                activeSeed === 'robusta'
                  ? 'bg-[#8e2a4c] text-[#f6eee0]'
                  : 'text-[#3a271d] hover:bg-[#6b4c3b]/10'
              }`}
            >
              Robusta ({seeds.robusta})
            </button>
            <button
              type="button"
              onClick={() => setActiveSeed('liberica')}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 font-bold transition ${
                activeSeed === 'liberica'
                  ? 'bg-[#5c3d2e] text-[#f6eee0]'
                  : 'text-[#3a271d] hover:bg-[#6b4c3b]/10'
              }`}
            >
              Liberica ({seeds.liberica})
            </button>
            <button
              type="button"
              onClick={() => setActiveSeed('geisha')}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 font-bold transition ${
                activeSeed === 'geisha'
                  ? 'bg-[#c89e55] text-[#3a271d]'
                  : 'text-[#3a271d] hover:bg-[#6b4c3b]/10'
              }`}
            >
              Geisha ({seeds.geisha})
            </button>
          </div>
        )}

        {/* Toast / Status message */}
        <div className="hud-panel rounded-full px-4 py-1 text-xs font-medium opacity-95">
          {statusMessage}
        </div>

        {/* Toolbar */}
        <div className="flex w-full items-end justify-between">
          <div className="hidden rounded-xl bg-[#2b211b]/75 px-3 py-1.5 text-[11px] text-[#f6eee0]/90 sm:block">
            <span className="font-semibold">WASD / Panah</span> Jalan &nbsp;•&nbsp;{' '}
            <span className="font-semibold">Space / E / Klik</span> Aksi &nbsp;•&nbsp;{' '}
            <span className="font-semibold">1-3</span> Alat
          </div>

          <div className="hud-panel pointer-events-auto mx-auto flex items-center gap-2 rounded-2xl p-1.5 sm:mx-0">
            {TOOLS.map((tool) => {
              const isActive = activeTool === tool.id
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveTool(tool.id)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isActive
                      ? 'bg-[#6b4c3b] text-[#f6eee0] shadow-inner'
                      : 'bg-transparent text-[#3a271d] hover:bg-[#6b4c3b]/15'
                  }`}
                >
                  <span className="text-sm">{tool.icon}</span>
                  <span>{tool.label}</span>
                  {tool.id === 'plant' && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-[#ffe8a8]/25 text-[#ffe8a8]'
                          : 'bg-[#3a6b41]/15 text-[#3a6b41]'
                      }`}
                    >
                      {seeds[activeSeed]}
                    </span>
                  )}
                  <kbd
                    className={`ml-0.5 rounded px-1.5 py-0.5 text-[10px] ${
                      isActive ? 'bg-[#f6eee0]/25' : 'bg-[#6b4c3b]/15'
                    }`}
                  >
                    {tool.key}
                  </kbd>
                </button>
              )
            })}
          </div>

          <div className="hidden w-52 sm:block" />
        </div>
      </div>
    </div>
  )
}
