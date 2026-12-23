import { useState } from 'react'
import { sound } from '../game/audio'
import {
  getAffinityTier,
  LEGENDARY_RECIPES,
  ROAST_LABELS,
  type RoastQuality,
  SEED_LABELS,
  type SeedType,
  useGameStore,
} from '../store/gameStore'
import {
  type CloudSyncStatus,
  getSlotCode,
  isCloudSaveEnabled,
  pushCloudSave,
  setSlotCode,
} from '../lib/cloudSave'
import { QuestPanel } from './QuestPanel'

const ALL_VARIETIES: SeedType[] = ['arabica', 'robusta', 'liberica', 'geisha']
const ALL_ROASTS: RoastQuality[] = ['light', 'medium', 'dark']

export function JournalModal() {
  const open = useGameStore((s) => s.journalOpen)
  const day = useGameStore((s) => s.day)
  const coins = useGameStore((s) => s.coins)
  const totalRoasted = useGameStore((s) => s.totalRoasted)
  const discoveredVarieties = useGameStore((s) => s.discoveredVarieties)
  const discoveredRoasts = useGameStore((s) => s.discoveredRoasts)
  const npcs = useGameStore((s) => s.npcs)
  const setJournalOpen = useGameStore((s) => s.setJournalOpen)
  const resetAllSave = useGameStore((s) => s.resetAllSave)

  const [tab, setTab] = useState<'koleksi' | 'misi' | 'resep' | 'card'>('koleksi')
  const [slotInput, setSlotInput] = useState(() => getSlotCode())
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(() =>
    isCloudSaveEnabled() ? 'synced' : 'local_only'
  )
  const [syncMessage, setSyncMessage] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  if (!open) return null

  const maxAffinity = Math.max(0, ...npcs.map((n) => n.affinity))
  const recipeCtx = {
    totalRoasted,
    day,
    maxAffinity,
    discoveredVarieties,
    discoveredRoasts,
  }
  const unlockedRecipes = LEGENDARY_RECIPES.filter((r) => r.isUnlocked(recipeCtx))

  const handleDownloadCard = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 360
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Cozy parchment background
    ctx.fillStyle = '#f6eee0'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#6b4c3b'
    ctx.lineWidth = 10
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28)

    // Header
    ctx.fillStyle = '#3a271d'
    ctx.font = 'bold 34px system-ui, sans-serif'
    ctx.fillText('Roast & Roots', 44, 72)
    ctx.fillStyle = '#6b4c3b'
    ctx.font = '16px system-ui, sans-serif'
    ctx.fillText('Kartu Ringkasan Kedai & Kebun Kopi', 44, 100)

    // Divider
    ctx.fillStyle = '#d9c5a7'
    ctx.fillRect(44, 118, canvas.width - 88, 2)

    // Stats
    ctx.fillStyle = '#3a271d'
    ctx.font = 'bold 20px system-ui, sans-serif'
    ctx.fillText(`Hari ke-${day}`, 44, 162)
    ctx.fillText(`Coins: ${coins}`, 220, 162)
    ctx.fillText(`Total Sangrai: ${totalRoasted}`, 400, 162)

    ctx.font = '16px system-ui, sans-serif'
    ctx.fillText(
      `Varietas Ditemukan: ${discoveredVarieties.length}/${ALL_VARIETIES.length}`,
      44,
      208
    )
    ctx.fillText(
      `Resep Kakek Terbuka: ${unlockedRecipes.length}/${LEGENDARY_RECIPES.length}`,
      44,
      238
    )

    // NPC Affinity
    ctx.fillStyle = '#6b4c3b'
    ctx.font = 'bold 16px system-ui, sans-serif'
    const npcLine = npcs
      .map((n) => `${n.name} (${n.affinity}♥)`)
      .join('   •   ')
    ctx.fillText(npcLine, 44, 286)

    // Footer
    ctx.fillStyle = '#8c6244'
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText('Dibuat di Roast & Roots — Cozy Coffee Farm Sim', 44, 326)

    const link = document.createElement('a')
    link.download = `roast-and-roots-hari-${day}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="hud-panel w-full max-w-md rounded-3xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#3a271d]">
              📖 Jurnal &amp; Buku Kakek
            </h2>
            <p className="text-xs text-[#6b4c3b]">
              Koleksi, resep legendaris, &amp; kartu kedai
            </p>
          </div>
          <button
            type="button"
            onClick={() => setJournalOpen(false)}
            className="cursor-pointer rounded-full bg-[#6b4c3b]/15 px-2.5 py-1 text-xs font-bold hover:bg-[#6b4c3b]/25"
          >
            Tutup
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-3 flex gap-1 rounded-2xl bg-[#6b4c3b]/10 p-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setTab('koleksi')}
            className={`flex-1 cursor-pointer rounded-xl py-1.5 transition ${
              tab === 'koleksi' ? 'bg-[#6b4c3b] text-[#f6eee0]' : 'text-[#3a271d]'
            }`}
          >
            Koleksi
          </button>
          <button
            type="button"
            onClick={() => setTab('misi')}
            className={`flex-1 cursor-pointer rounded-xl py-1.5 transition ${
              tab === 'misi' ? 'bg-[#6b4c3b] text-[#f6eee0]' : 'text-[#3a271d]'
            }`}
          >
            Misi
          </button>
          <button
            type="button"
            onClick={() => setTab('resep')}
            className={`flex-1 cursor-pointer rounded-xl py-1.5 transition ${
              tab === 'resep' ? 'bg-[#6b4c3b] text-[#f6eee0]' : 'text-[#3a271d]'
            }`}
          >
            Resep ({unlockedRecipes.length}/{LEGENDARY_RECIPES.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('card')}
            className={`flex-1 cursor-pointer rounded-xl py-1.5 transition ${
              tab === 'card' ? 'bg-[#6b4c3b] text-[#f6eee0]' : 'text-[#3a271d]'
            }`}
          >
            Card
          </button>
        </div>

        {tab === 'misi' && <QuestPanel />}

        {tab === 'koleksi' && (
          <>
            <div className="mb-3">
              <div className="mb-1.5 text-[11px] font-bold uppercase text-[#6b4c3b]">
                Varietas Kopi ({discoveredVarieties.length}/{ALL_VARIETIES.length})
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ALL_VARIETIES.map((v) => {
                  const found = discoveredVarieties.includes(v)
                  return (
                    <div
                      key={v}
                      className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                        found
                          ? 'border-[#3a6b41]/40 bg-[#768e67]/20 text-[#2c5234]'
                          : 'border-[#6b4c3b]/20 bg-white/40 text-[#6b4c3b]/60'
                      }`}
                    >
                      {found ? `✓ ${SEED_LABELS[v]}` : '???'}
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="mb-3">
              <div className="mb-1.5 text-[11px] font-bold uppercase text-[#6b4c3b]">
                Level Sangrai ({discoveredRoasts.length}/{ALL_ROASTS.length})
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {ALL_ROASTS.map((r) => {
                  const found = discoveredRoasts.includes(r)
                  return (
                    <div
                      key={r}
                      className={`rounded-xl border px-2 py-1.5 text-center text-[11px] font-semibold ${
                        found
                          ? 'border-[#6b4c3b]/40 bg-[#6b4c3b]/15 text-[#3a271d]'
                          : 'border-[#6b4c3b]/20 bg-white/40 text-[#6b4c3b]/60'
                      }`}
                    >
                      {found ? `✓ ${ROAST_LABELS[r]}` : '???'}
                    </div>
                  )
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[11px] font-bold uppercase text-[#6b4c3b]">
                Pelanggan &amp; Tier Cerita
              </div>
              <div className="space-y-1.5">
                {npcs.map((npc) => {
                  const tier = getAffinityTier(npc.affinity)
                  return (
                    <div
                      key={npc.id}
                      className="flex items-center justify-between rounded-xl bg-white/60 px-3 py-1.5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#3a271d]">{npc.name}</span>
                        <span className="ml-1.5 rounded bg-[#6b4c3b]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#6b4c3b]">
                          {tier.label}
                        </span>
                      </div>
                      <div className="font-bold text-[#c83e3b]">
                        {npc.affinity > 0 ? '❤️'.repeat(Math.min(5, npc.affinity)) : '—'}{' '}
                        <span className="text-[11px] text-[#6b4c3b]">({npc.affinity})</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}

        {tab === 'resep' && (
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {LEGENDARY_RECIPES.map((recipe) => {
              const unlocked = recipe.isUnlocked(recipeCtx)
              return (
                <div
                  key={recipe.id}
                  className={`rounded-2xl border p-3 text-xs ${
                    unlocked
                      ? 'border-[#3a6b41]/35 bg-[#768e67]/15'
                      : 'border-[#6b4c3b]/20 bg-white/40 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-[#3a271d]">
                    <span>{unlocked ? `☕ ${recipe.name}` : '🔒 Resep Terkunci'}</span>
                    <span className="text-[10px] uppercase text-[#6b4c3b]">
                      {unlocked ? 'Terbuka' : 'Terkunci'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#6b4c3b]">
                    Syarat: {recipe.requirement}
                  </div>
                  {unlocked && (
                    <div className="mt-1 italic text-[11px] text-[#3a271d]/85">
                      {recipe.lore}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {tab === 'card' && (
          <div className="text-center">
            <div className="mb-3 rounded-2xl border-2 border-[#6b4c3b] bg-[#f6eee0] p-4 text-left shadow-inner">
              <div className="text-base font-extrabold text-[#3a271d]">
                Roast &amp; Roots
              </div>
              <div className="mb-2 text-[11px] text-[#6b4c3b]">
                Hari ke-{day} • {coins} Coins • {totalRoasted} Sangrai
              </div>
              <div className="text-[11px] font-semibold text-[#3a6b41]">
                Resep Terbuka: {unlockedRecipes.length}/{LEGENDARY_RECIPES.length} •
                Varietas: {discoveredVarieties.length}/{ALL_VARIETIES.length}
              </div>
              <div className="mt-1 text-[10px] text-[#6b4c3b]">
                Save: {isCloudSaveEnabled() ? 'Cloud + Lokal (v4)' : 'Lokal (v4)'}
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadCard}
              className="mb-3 cursor-pointer rounded-xl bg-[#6b4c3b] px-5 py-2 text-xs font-bold text-[#f6eee0] transition hover:bg-[#52392b]"
            >
              Unduh Roastery Card (PNG)
            </button>

            {/* Cloud Sync UX */}
            <div className="mb-3 rounded-2xl border border-[#6b4c3b]/20 bg-white/60 p-3 text-left text-[11px]">
              <div className="mb-1.5 flex items-center justify-between font-bold">
                <span>Cloud Sync</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    syncStatus === 'synced'
                      ? 'bg-[#3a6b41]/15 text-[#2c5234]'
                      : syncStatus === 'offline_error'
                        ? 'bg-[#c83e3b]/15 text-[#9e2b29]'
                        : 'bg-[#6b4c3b]/15 text-[#6b4c3b]'
                  }`}
                >
                  {syncStatus === 'synced'
                    ? 'Synced'
                    : syncStatus === 'offline_error'
                      ? 'Offline/Error'
                      : 'Local Only'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="flex-1 rounded-lg border border-[#6b4c3b]/30 bg-white px-2 py-1 text-[11px] font-mono"
                  placeholder="Slot code"
                />
                <button
                  type="button"
                  onClick={async () => {
                    sound.playClick()
                    setSlotCode(slotInput)
                    const s = useGameStore.getState()
                    const res = await pushCloudSave({
                      day: s.day,
                      coins: s.coins,
                      totalRoasted: s.totalRoasted,
                    })
                    setSyncStatus(res.status)
                    setSyncMessage(res.message)
                  }}
                  className="cursor-pointer rounded-lg bg-[#3a6b41] px-2.5 py-1 text-[11px] font-bold text-[#f6eee0]"
                >
                  Sync Now
                </button>
              </div>
              {syncMessage && (
                <div className="mt-1 text-[10px] text-[#6b4c3b]">{syncMessage}</div>
              )}
            </div>

            {/* 2-Step Reset Save */}
            <div className="flex items-center justify-center gap-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="cursor-pointer rounded-xl bg-[#c83e3b]/15 px-3 py-1.5 text-[11px] font-bold text-[#9e2b29] hover:bg-[#c83e3b]/25"
                >
                  Reset Save
                </button>
              ) : (
                <>
                  <span className="text-[11px] font-semibold text-[#9e2b29]">
                    Yakin hapus semua progres?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      resetAllSave()
                      setConfirmReset(false)
                    }}
                    className="cursor-pointer rounded-lg bg-[#c83e3b] px-2.5 py-1 text-[11px] font-bold text-[#f6eee0]"
                  >
                    Ya, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer rounded-lg bg-[#6b4c3b]/15 px-2.5 py-1 text-[11px] font-bold"
                  >
                    Batal
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
