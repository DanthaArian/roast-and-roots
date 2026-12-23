import { create } from 'zustand'

export type ToolType = 'plant' | 'water' | 'harvest'
export type SeedType = 'arabica' | 'robusta' | 'liberica' | 'geisha'
export type RoastQuality = 'light' | 'medium' | 'dark'
export type WeatherType = 'sunny' | 'rainy'
export type BuffType = 'speed' | 'focus' | 'night_owl'
export type UpgradeKey = 'compost' | 'stabilizer' | 'wideWater'

export interface ActiveBuff {
  type: BuffType
  label: string
  expiresAt: number
}

export interface UpgradesState {
  compost: number
  stabilizer: number
  wideWater: number
}

export interface NpcProfile {
  id: 'darma' | 'nadia' | 'raka'
  name: string
  role: string
  color: string
  affinity: number
  order: RoastQuality
  servedToday: boolean
  dialog: string
}

export interface LegendaryRecipe {
  id: string
  name: string
  requirement: string
  lore: string
  isUnlocked: (s: {
    totalRoasted: number
    day: number
    maxAffinity: number
    discoveredVarieties: SeedType[]
    discoveredRoasts: RoastQuality[]
  }) => boolean
}

export interface DailyStats {
  cherriesHarvested: number
  beansRoasted: number
  coinsEarned: number
  ordersServed: number
}

interface SaveDataV4 {
  version: 4
  coins: number
  day: number
  coffeeCherries: number
  seeds: Record<SeedType, number>
  roastedBeans: Record<RoastQuality, number>
  affinity: Record<NpcProfile['id'], number>
  weather: WeatherType
  discoveredVarieties: SeedType[]
  discoveredRoasts: RoastQuality[]
  upgrades: UpgradesState
  totalRoasted: number
  muted: boolean
}

const SAVE_KEY_V1 = 'roast_and_roots_save_v1'
const SAVE_KEY_V2 = 'roast_and_roots_save_v2'
const SAVE_KEY_V3 = 'roast_and_roots_save_v3'
export const SAVE_KEY_V4 = 'roast_and_roots_save_v4'

export const CHERRY_SELL_PRICE = 15
export const SEED_PRICES: Record<SeedType, number> = {
  arabica: 8,
  robusta: 14,
  liberica: 22,
  geisha: 34,
}
export const SEED_LABELS: Record<SeedType, string> = {
  arabica: 'Arabica Kabut',
  robusta: 'Robusta Bukit',
  liberica: 'Liberica Tua',
  geisha: 'Geisha Embun',
}
export const SEED_YIELDS: Record<SeedType, number> = {
  arabica: 1,
  robusta: 2,
  liberica: 2,
  geisha: 3,
}
export const ROAST_PRICES: Record<RoastQuality, number> = {
  light: 30,
  medium: 42,
  dark: 35,
}
export const ROAST_LABELS: Record<RoastQuality, string> = {
  light: 'Light Roast',
  medium: 'Medium Roast',
  dark: 'Dark Roast',
}

export const UPGRADE_INFO: Record<
  UpgradeKey,
  { name: string; desc: string; cost: number }
> = {
  compost: {
    name: 'Kompos / Tanah Subur',
    desc: 'Tanaman tumbuh ~35% lebih cepat',
    cost: 60,
  },
  stabilizer: {
    name: 'Roaster Stabilizer',
    desc: 'Zona target sangrai lebih lebar & aman',
    cost: 75,
  },
  wideWater: {
    name: 'Gembor Lebar (3×3)',
    desc: 'Menyiram petak sekitar sekaligus',
    cost: 90,
  },
}

export const LEGENDARY_RECIPES: LegendaryRecipe[] = [
  {
    id: 'embun_pagi',
    name: 'Embun Pagi V60',
    requirement: 'Sangrai minimal 1 biji kopi',
    lore: 'Catatan Kakek: "Seduh perlahan saat kabut masih menyelimuti kebun."',
    isUnlocked: (s) => s.totalRoasted >= 1,
  },
  {
    id: 'butterscotch_senja',
    name: 'Butterscotch Senja',
    requirement: 'Buka Medium & Dark Roast',
    lore: 'Catatan Kakek: "Rasa manis karamel muncul tepat sebelum senja turun."',
    isUnlocked: (s) =>
      s.discoveredRoasts.includes('medium') && s.discoveredRoasts.includes('dark'),
  },
  {
    id: 'kabut_espresso',
    name: 'Kabut Espresso',
    requirement: 'Panen Arabica & Robusta',
    lore: 'Catatan Kakek: "Perpaduan lembut dan mantap untuk memulai hari sibuk."',
    isUnlocked: (s) =>
      s.discoveredVarieties.includes('arabica') &&
      s.discoveredVarieties.includes('robusta'),
  },
  {
    id: 'pusaka_lembah',
    name: 'Pusaka Lembah',
    requirement: 'Affinity NPC mencapai 3 (Sahabat)',
    lore: 'Catatan Kakek: "Kopi terbaik selalu dinikmati bersama teman lama."',
    isUnlocked: (s) => s.maxAffinity >= 3,
  },
  {
    id: 'mahkota_geisha',
    name: 'Mahkota Geisha',
    requirement: 'Capai Hari ke-5 atau panen Geisha Embun',
    lore: 'Catatan Kakek: "Wangi bunga liar pegunungan dalam satu cangkir hangat."',
    isUnlocked: (s) => s.day >= 5 || s.discoveredVarieties.includes('geisha'),
  },
]

export function getAffinityTier(affinity: number): {
  label: string
  bonus: number
} {
  if (affinity >= 5) return { label: 'Kepercayaan', bonus: 15 }
  if (affinity >= 3) return { label: 'Sahabat', bonus: 8 }
  return { label: 'Kenalan', bonus: 0 }
}

export function isFestivalDay(day: number): boolean {
  return day > 0 && day % 5 === 0
}

const NPC_TEMPLATES: Array<Omit<NpcProfile, 'affinity' | 'order' | 'servedToday'>> = [
  {
    id: 'darma',
    name: 'Pak Darma',
    role: 'Tetangga Kebun',
    color: '#754f38',
    dialog: 'Aroma kopinya bikin pagi makin hangat. Terima kasih!',
  },
  {
    id: 'nadia',
    name: 'Nadia',
    role: 'Barista Keliling',
    color: '#c83e3b',
    dialog: 'Profil sangrai ini pas banget buat seduhan manual!',
  },
  {
    id: 'raka',
    name: 'Raka',
    role: 'Pecinta Kopi',
    color: '#3a6b41',
    dialog: 'Mantap! Lain kali aku mampir lagi buat pesan baru.',
  },
]

function getNpcDialogByTier(npc: NpcProfile): string {
  const tier = getAffinityTier(npc.affinity).label
  if (tier === 'Kepercayaan') {
    return `${npc.name} tersenyum hangat: "Resepmu benar-benar setara racikan Kakek!"`
  }
  if (tier === 'Sahabat') {
    return `${npc.name}: "Kita sudah akrab banget, kopimu selalu jadi andalanku!"`
  }
  return `${npc.name}: "${npc.dialog}"`
}

function pickOrderForNpc(day: number, id: NpcProfile['id']): RoastQuality {
  const options: RoastQuality[] = ['light', 'medium', 'dark']
  const offset = id === 'darma' ? 0 : id === 'nadia' ? 1 : 2
  return options[(day + offset) % options.length]
}

function createDailyNpcs(
  day: number,
  affinity: Record<NpcProfile['id'], number>
): NpcProfile[] {
  return NPC_TEMPLATES.map((tpl) => ({
    ...tpl,
    affinity: affinity[tpl.id] ?? 0,
    order: pickOrderForNpc(day, tpl.id),
    servedToday: false,
  }))
}

function loadSave(): SaveDataV4 {
  const defaultSave: SaveDataV4 = {
    version: 4,
    coins: 50,
    day: 1,
    coffeeCherries: 0,
    seeds: { arabica: 6, robusta: 2, liberica: 0, geisha: 0 },
    roastedBeans: { light: 0, medium: 0, dark: 0 },
    affinity: { darma: 0, nadia: 0, raka: 0 },
    weather: 'sunny',
    discoveredVarieties: [],
    discoveredRoasts: [],
    upgrades: { compost: 0, stabilizer: 0, wideWater: 0 },
    totalRoasted: 0,
    muted: false,
  }

  try {
    const rawV4 = localStorage.getItem(SAVE_KEY_V4)
    if (rawV4) {
      const p = JSON.parse(rawV4) as Partial<SaveDataV4>
      return {
        ...defaultSave,
        ...p,
        coins: 0,
        version: 4,
        seeds: {
          arabica: p.seeds?.arabica ?? defaultSave.seeds.arabica,
          robusta: p.seeds?.robusta ?? defaultSave.seeds.robusta,
          liberica: p.seeds?.liberica ?? 0,
          geisha: p.seeds?.geisha ?? 0,
        },
        roastedBeans: {
          light: p.roastedBeans?.light ?? 0,
          medium: p.roastedBeans?.medium ?? 0,
          dark: p.roastedBeans?.dark ?? 0,
        },
        affinity: {
          darma: p.affinity?.darma ?? 0,
          nadia: p.affinity?.nadia ?? 0,
          raka: p.affinity?.raka ?? 0,
        },
        upgrades: {
          compost: p.upgrades?.compost ?? 0,
          stabilizer: p.upgrades?.stabilizer ?? 0,
          wideWater: p.upgrades?.wideWater ?? 0,
        },
        totalRoasted: typeof p.totalRoasted === 'number' ? p.totalRoasted : 0,
        weather: p.weather === 'rainy' ? 'rainy' : 'sunny',
        discoveredVarieties: Array.isArray(p.discoveredVarieties)
          ? p.discoveredVarieties
          : [],
        discoveredRoasts: Array.isArray(p.discoveredRoasts)
          ? p.discoveredRoasts
          : [],
        muted: Boolean(p.muted),
      }
    }

    // Safe migration v3 -> v4
    const rawV3 = localStorage.getItem(SAVE_KEY_V3)
    if (rawV3) {
      const v3 = JSON.parse(rawV3) as Partial<SaveDataV4>
      const migrated: SaveDataV4 = {
        ...defaultSave,
        ...v3,
        version: 4,
        seeds: {
          arabica: v3.seeds?.arabica ?? defaultSave.seeds.arabica,
          robusta: v3.seeds?.robusta ?? defaultSave.seeds.robusta,
          liberica: 0,
          geisha: 0,
        },
        upgrades: { compost: 0, stabilizer: 0, wideWater: 0 },
        totalRoasted:
          (v3.roastedBeans?.light ?? 0) +
          (v3.roastedBeans?.medium ?? 0) +
          (v3.roastedBeans?.dark ?? 0),
      }
      localStorage.setItem(SAVE_KEY_V4, JSON.stringify(migrated))
      return migrated
    }

    // Safe migration v2 -> v4
    const rawV2 = localStorage.getItem(SAVE_KEY_V2)
    if (rawV2) {
      const v2 = JSON.parse(rawV2) as Partial<SaveDataV4>
      const migrated: SaveDataV4 = {
        ...defaultSave,
        ...v2,
        version: 4,
        seeds: {
          arabica: v2.seeds?.arabica ?? defaultSave.seeds.arabica,
          robusta: v2.seeds?.robusta ?? defaultSave.seeds.robusta,
          liberica: 0,
          geisha: 0,
        },
      }
      localStorage.setItem(SAVE_KEY_V4, JSON.stringify(migrated))
      return migrated
    }

    // Safe migration v1 -> v4
    const rawV1 = localStorage.getItem(SAVE_KEY_V1)
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as {
        coins?: number
        day?: number
        coffeeCherries?: number
      }
      const migrated: SaveDataV4 = {
        ...defaultSave,
        coins: typeof v1.coins === 'number' ? v1.coins : defaultSave.coins,
        day: typeof v1.day === 'number' && v1.day >= 1 ? v1.day : 1,
        coffeeCherries:
          typeof v1.coffeeCherries === 'number' ? v1.coffeeCherries : 0,
      }
      localStorage.setItem(SAVE_KEY_V4, JSON.stringify(migrated))
      return migrated
    }
  } catch {
    // Ignore storage errors
  }

  return defaultSave
}

function persistState(state: GameState) {
  try {
    const affinity: Record<NpcProfile['id'], number> = {
      darma: state.npcs.find((n) => n.id === 'darma')?.affinity ?? 0,
      nadia: state.npcs.find((n) => n.id === 'nadia')?.affinity ?? 0,
      raka: state.npcs.find((n) => n.id === 'raka')?.affinity ?? 0,
    }
    const payload: SaveDataV4 = {
      version: 4,
      coins: state.coins,
      day: state.day,
      coffeeCherries: state.coffeeCherries,
      seeds: state.seeds,
      roastedBeans: state.roastedBeans,
      affinity,
      weather: state.weather,
      discoveredVarieties: state.discoveredVarieties,
      discoveredRoasts: state.discoveredRoasts,
      upgrades: state.upgrades,
      totalRoasted: state.totalRoasted,
      muted: state.muted,
    }
    localStorage.setItem(SAVE_KEY_V4, JSON.stringify(payload))
  } catch {
    // Ignore storage quota errors
  }
}

const emptyStats = (): DailyStats => ({
  cherriesHarvested: 0,
  beansRoasted: 0,
  coinsEarned: 0,
  ordersServed: 0,
})

interface GameState {
  coins: number
  day: number
  timeMinutes: number
  weather: WeatherType
  coffeeCherries: number
  seeds: Record<SeedType, number>
  activeSeed: SeedType
  roastedBeans: Record<RoastQuality, number>
  activeTool: ToolType
  nearZone: 'none' | 'shop' | 'roaster' | 'npc' | 'house'
  activeNpcId: NpcProfile['id']
  npcs: NpcProfile[]
  dailyStats: DailyStats
  upgrades: UpgradesState
  totalRoasted: number
  activeBuff: ActiveBuff | null
  claimedQuests: string[]

  shopOpen: boolean
  roasterOpen: boolean
  daySummaryOpen: boolean
  journalOpen: boolean
  backpackOpen: boolean
  muted: boolean
  discoveredVarieties: SeedType[]
  discoveredRoasts: RoastQuality[]
  statusMessage: string
  coffeeSipRequest: { id: number; roast: RoastQuality } | null

  setActiveTool: (tool: ToolType) => void
  setActiveSeed: (seed: SeedType) => void
  setNearZone: (zone: 'none' | 'shop' | 'roaster' | 'npc' | 'house') => void
  setStatusMessage: (msg: string) => void
  setShopOpen: (open: boolean) => void
  setRoasterOpen: (open: boolean) => void
  setDaySummaryOpen: (open: boolean) => void
  setJournalOpen: (open: boolean) => void
  setBackpackOpen: (open: boolean) => void
  toggleMute: () => void

  consumeSeed: (seed: SeedType) => boolean
  buySeed: (seed: SeedType, qty?: number) => boolean
  buyUpgrade: (key: UpgradeKey) => boolean
  drinkCoffee: (roast: RoastQuality) => boolean
  addCherries: (amount: number, variety?: SeedType) => void
  sellAllCherries: () => number
  roastOneCherry: (result: RoastQuality | 'burnt') => boolean
  serveNpc: (npcId: NpcProfile['id']) => {
    ok: boolean
    earned?: number
    dialog?: string
    reason?: string
  }
  advanceTime: (deltaMinutes: number) => void
  sleepToNextDay: () => void
  claimQuest: (questId: string, rewardCoins: number, bonusSeed?: SeedType) => boolean
  resetAllSave: () => void
  isAnyModalOpen: () => boolean
}

const initial = loadSave()
const initialNpcs = createDailyNpcs(initial.day, initial.affinity)

export const useGameStore = create<GameState>((set, get) => ({
  coins: initial.coins,
  day: initial.day,
  timeMinutes: 0,
  weather: initial.weather,
  coffeeCherries: initial.coffeeCherries,
  seeds: initial.seeds,
  activeSeed: 'arabica',
  roastedBeans: initial.roastedBeans,
  activeTool: 'plant',
  nearZone: 'none',
  activeNpcId: initialNpcs[(initial.day - 1) % initialNpcs.length].id,
  npcs: initialNpcs,
  dailyStats: emptyStats(),
  upgrades: initial.upgrades,
  totalRoasted: initial.totalRoasted,
  activeBuff: null,
  claimedQuests: [],

  shopOpen: false,
  roasterOpen: false,
  daySummaryOpen: false,
  journalOpen: false,
  backpackOpen: false,
  muted: initial.muted,
  discoveredVarieties: initial.discoveredVarieties,
  discoveredRoasts: initial.discoveredRoasts,
  statusMessage: isFestivalDay(initial.day)
    ? `Festival Panen Hari ke-${initial.day}! Bonus koin aktif di Kedai.`
    : 'Selamat datang di Fase 4! Tekan [B] untuk Ransel & minum kopi.',
  coffeeSipRequest: null,

  isAnyModalOpen: () => {
    const s = get()
    return s.shopOpen || s.roasterOpen || s.daySummaryOpen || s.journalOpen || s.backpackOpen
  },

  setActiveTool: (tool) => set({ activeTool: tool }),
  setActiveSeed: (seed) => set({ activeSeed: seed }),
  setNearZone: (zone) => {
    if (get().nearZone !== zone) set({ nearZone: zone })
  },
  setStatusMessage: (msg) => set({ statusMessage: msg }),
  setShopOpen: (open) => set({ shopOpen: open }),
  setRoasterOpen: (open) => set({ roasterOpen: open }),
  setDaySummaryOpen: (open) => set({ daySummaryOpen: open }),
  setJournalOpen: (open) => set({ journalOpen: open }),
  setBackpackOpen: (open) => set({ backpackOpen: open }),
  toggleMute: () =>
    set((s) => {
      const next = { ...s, muted: !s.muted }
      persistState(next)
      return { muted: next.muted }
    }),

  consumeSeed: (seed) => {
    const state = get()
    if (state.seeds[seed] <= 0) return false
    set((s) => {
      const next = { ...s, seeds: { ...s.seeds, [seed]: s.seeds[seed] - 1 } }
      persistState(next)
      return { seeds: next.seeds }
    })
    return true
  },

  buySeed: (seed, qty = 1) => {
    const cost = SEED_PRICES[seed] * qty
    const state = get()
    if (state.coins < cost) {
      set({ statusMessage: 'Coins tidak cukup untuk membeli bibit.' })
      return false
    }
    set((s) => {
      const next = {
        ...s,
        coins: s.coins - cost,
        seeds: { ...s.seeds, [seed]: s.seeds[seed] + qty },
        statusMessage: `Membeli +${qty} bibit ${SEED_LABELS[seed]} (-${cost} Coins).`,
      }
      persistState(next)
      return {
        coins: next.coins,
        seeds: next.seeds,
        statusMessage: next.statusMessage,
      }
    })
    return true
  },

  buyUpgrade: (key) => {
    const state = get()
    if (state.upgrades[key] > 0) {
      set({ statusMessage: `${UPGRADE_INFO[key].name} sudah dimiliki.` })
      return false
    }
    const cost = UPGRADE_INFO[key].cost
    if (state.coins < cost) {
      set({ statusMessage: 'Coins belum cukup untuk upgrade ini.' })
      return false
    }
    set((s) => {
      const next = {
        ...s,
        coins: s.coins - cost,
        upgrades: { ...s.upgrades, [key]: 1 },
        statusMessage: `Upgrade aktif: ${UPGRADE_INFO[key].name}!`,
      }
      persistState(next)
      return {
        coins: next.coins,
        upgrades: next.upgrades,
        statusMessage: next.statusMessage,
      }
    })
    return true
  },

  drinkCoffee: (roast) => {
    const state = get()
    if (state.roastedBeans[roast] <= 0) return false
    const durationMs = 20000
    const buffMap: Record<RoastQuality, ActiveBuff> = {
      light: {
        type: 'speed',
        label: 'Speed Boost (20d)',
        expiresAt: Date.now() + durationMs,
      },
      medium: {
        type: 'focus',
        label: 'Focus Surge +15 Coins',
        expiresAt: Date.now() + durationMs,
      },
      dark: {
        type: 'night_owl',
        label: 'Night Owl (Waktu Pelan)',
        expiresAt: Date.now() + durationMs,
      },
    }
    const buff = buffMap[roast]
    set((s) => {
      const nextBeans = { ...s.roastedBeans, [roast]: s.roastedBeans[roast] - 1 }
      const next = {
        ...s,
        roastedBeans: nextBeans,
        activeBuff: buff,
        statusMessage: `Menyeruput ${ROAST_LABELS[roast]}! Buff aktif: ${buff.label}.`,
      }
      persistState(next)
      return {
        roastedBeans: nextBeans,
        activeBuff: buff,
        statusMessage: next.statusMessage,
        coffeeSipRequest: { id: Date.now(), roast },
      }
    })
    return true
  },

  addCherries: (amount, variety) =>
    set((s) => {
      const discoveredVarieties =
        variety && !s.discoveredVarieties.includes(variety)
          ? [...s.discoveredVarieties, variety]
          : s.discoveredVarieties
      const next = {
        ...s,
        coffeeCherries: s.coffeeCherries + amount,
        discoveredVarieties,
        dailyStats: {
          ...s.dailyStats,
          cherriesHarvested: s.dailyStats.cherriesHarvested + amount,
        },
      }
      persistState(next)
      return {
        coffeeCherries: next.coffeeCherries,
        discoveredVarieties,
        dailyStats: next.dailyStats,
      }
    }),

  sellAllCherries: () => {
    const state = get()
    if (state.coffeeCherries <= 0) return 0
    const festivalBonus = isFestivalDay(state.day) ? 5 : 0
    const earned = state.coffeeCherries * (CHERRY_SELL_PRICE + festivalBonus)
    set((s) => {
      const next = {
        ...s,
        coins: s.coins + earned,
        coffeeCherries: 0,
        dailyStats: {
          ...s.dailyStats,
          coinsEarned: s.dailyStats.coinsEarned + earned,
        },
        statusMessage: `Menjual Coffee Cherry mentah (+${earned} Coins).`,
      }
      persistState(next)
      return {
        coins: next.coins,
        coffeeCherries: 0,
        dailyStats: next.dailyStats,
        statusMessage: next.statusMessage,
      }
    })
    return earned
  },

  roastOneCherry: (result) => {
    const state = get()
    if (state.coffeeCherries <= 0) return false
    set((s) => {
      const nextCherries = s.coffeeCherries - 1
      if (result === 'burnt') {
        const next = {
          ...s,
          coffeeCherries: nextCherries,
          statusMessage: 'Oops! Terlalu panas, kopi gosong (Burnt). Coba lagi!',
        }
        persistState(next)
        return {
          coffeeCherries: nextCherries,
          statusMessage: next.statusMessage,
        }
      }
      const nextBeans = {
        ...s.roastedBeans,
        [result]: s.roastedBeans[result] + 1,
      }
      const discoveredRoasts = s.discoveredRoasts.includes(result)
        ? s.discoveredRoasts
        : [...s.discoveredRoasts, result]
      const next = {
        ...s,
        coffeeCherries: nextCherries,
        roastedBeans: nextBeans,
        discoveredRoasts,
        totalRoasted: s.totalRoasted + 1,
        dailyStats: {
          ...s.dailyStats,
          beansRoasted: s.dailyStats.beansRoasted + 1,
        },
        statusMessage: `Berhasil menyangrai 1 ${ROAST_LABELS[result]}!`,
      }
      persistState(next)
      return {
        coffeeCherries: nextCherries,
        roastedBeans: nextBeans,
        discoveredRoasts,
        totalRoasted: next.totalRoasted,
        dailyStats: next.dailyStats,
        statusMessage: next.statusMessage,
      }
    })
    return true
  },

  serveNpc: (npcId) => {
    const state = get()
    const npc = state.npcs.find((n) => n.id === npcId)
    if (!npc) return { ok: false, reason: 'Pelanggan tidak ditemukan.' }
    if (npc.servedToday) {
      return { ok: false, reason: `${npc.name} sudah dilayani hari ini.` }
    }
    const needed = npc.order
    if (state.roastedBeans[needed] <= 0) {
      return {
        ok: false,
        reason: `${npc.name} memesan ${ROAST_LABELS[needed]}. Sangrai dulu di Roaster!`,
      }
    }

    const tierBonus = getAffinityTier(npc.affinity).bonus
    const focusActive =
      state.activeBuff?.type === 'focus' && state.activeBuff.expiresAt > Date.now()
    const focusBonus = focusActive ? 15 : 0
    const festivalBonus = isFestivalDay(state.day) ? 20 : 0
    const earned = ROAST_PRICES[needed] + 10 + tierBonus + focusBonus + festivalBonus
    const dialog = getNpcDialogByTier(npc)

    set((s) => {
      const nextNpcs = s.npcs.map((n) =>
        n.id === npcId
          ? { ...n, servedToday: true, affinity: n.affinity + 1 }
          : n
      )
      const nextBeans = {
        ...s.roastedBeans,
        [needed]: s.roastedBeans[needed] - 1,
      }
      const next = {
        ...s,
        coins: s.coins + earned,
        roastedBeans: nextBeans,
        npcs: nextNpcs,
        activeBuff: focusActive ? null : s.activeBuff,
        dailyStats: {
          ...s.dailyStats,
          coinsEarned: s.dailyStats.coinsEarned + earned,
          ordersServed: s.dailyStats.ordersServed + 1,
        },
        statusMessage: `${dialog} (+${earned} Coins, +1 ❤️)`,
      }
      persistState(next)
      return {
        coins: next.coins,
        roastedBeans: nextBeans,
        npcs: nextNpcs,
        activeBuff: next.activeBuff,
        dailyStats: next.dailyStats,
        statusMessage: next.statusMessage,
      }
    })

    return { ok: true, earned, dialog }
  },

  advanceTime: (deltaMinutes) => {
    const state = get()
    if (state.isAnyModalOpen()) return
    // Clear expired buff
    if (state.activeBuff && state.activeBuff.expiresAt <= Date.now()) {
      set({ activeBuff: null })
    }
    const nightOwlActive =
      state.activeBuff?.type === 'night_owl' && state.activeBuff.expiresAt > Date.now()
    const scaledDelta = nightOwlActive ? deltaMinutes * 0.5 : deltaMinutes
    const nextTime = Math.min(720, state.timeMinutes + scaledDelta)
    if (nextTime >= 720 && state.timeMinutes < 720) {
      set({
        timeMinutes: 720,
        statusMessage: 'Hari sudah sore! Klik "Tidur" untuk istirahat.',
      })
      return
    }
    set({ timeMinutes: nextTime })
  },

  sleepToNextDay: () => {
    const state = get()
    const nextDay = state.day + 1
    const nextWeather: WeatherType = Math.random() < 0.35 ? 'rainy' : 'sunny'
    const affinity: Record<NpcProfile['id'], number> = {
      darma: state.npcs.find((n) => n.id === 'darma')?.affinity ?? 0,
      nadia: state.npcs.find((n) => n.id === 'nadia')?.affinity ?? 0,
      raka: state.npcs.find((n) => n.id === 'raka')?.affinity ?? 0,
    }
    const nextNpcs = createDailyNpcs(nextDay, affinity)
    const nextNpcId = nextNpcs[(nextDay - 1) % nextNpcs.length].id

    set((s) => {
      const next = {
        ...s,
        day: nextDay,
        timeMinutes: 0,
        weather: nextWeather,
        npcs: nextNpcs,
        activeNpcId: nextNpcId,
        dailyStats: emptyStats(),
        claimedQuests: [],
        daySummaryOpen: false,
        statusMessage: isFestivalDay(nextDay)
          ? `🎉 Festival Panen Hari ke-${nextDay}! Bonus koin besar menanti!`
          : nextWeather === 'rainy'
            ? `Hari ke-${nextDay} Berkabut/Hujan! Kebun otomatis lembap.`
            : `Selamat pagi hari ke-${nextDay}! Cuaca cerah.`,
      }
      persistState(next)
      return {
        day: next.day,
        timeMinutes: 0,
        weather: next.weather,
        npcs: next.npcs,
        activeNpcId: next.activeNpcId,
        dailyStats: next.dailyStats,
        claimedQuests: [],
        daySummaryOpen: false,
        statusMessage: next.statusMessage,
      }
    })
  },

  claimQuest: (questId, rewardCoins, bonusSeed) => {
    const state = get()
    if (state.claimedQuests.includes(questId)) return false
    set((s) => {
      const nextSeeds = bonusSeed
        ? { ...s.seeds, [bonusSeed]: s.seeds[bonusSeed] + 1 }
        : s.seeds
      const next = {
        ...s,
        coins: s.coins + rewardCoins,
        seeds: nextSeeds,
        claimedQuests: [...s.claimedQuests, questId],
        statusMessage: bonusSeed
          ? `Misi selesai! +${rewardCoins} Coins & +1 ${SEED_LABELS[bonusSeed]}.`
          : `Misi selesai! +${rewardCoins} Coins.`,
      }
      persistState(next)
      return {
        coins: next.coins,
        seeds: next.seeds,
        claimedQuests: next.claimedQuests,
        statusMessage: next.statusMessage,
      }
    })
    return true
  },

  resetAllSave: () => {
    try {
      localStorage.removeItem(SAVE_KEY_V1)
      localStorage.removeItem(SAVE_KEY_V2)
      localStorage.removeItem(SAVE_KEY_V3)
      localStorage.removeItem(SAVE_KEY_V4)
    } catch {
      // Ignore storage errors
    }
    const freshNpcs = createDailyNpcs(1, { darma: 0, nadia: 0, raka: 0 })
    set({
      coins: 50,
      day: 1,
      timeMinutes: 0,
      weather: 'sunny',
      coffeeCherries: 0,
      seeds: { arabica: 6, robusta: 2, liberica: 0, geisha: 0 },
      activeSeed: 'arabica',
      roastedBeans: { light: 0, medium: 0, dark: 0 },
      activeTool: 'plant',
      npcs: freshNpcs,
      activeNpcId: freshNpcs[0].id,
      dailyStats: emptyStats(),
      upgrades: { compost: 0, stabilizer: 0, wideWater: 0 },
      totalRoasted: 0,
      activeBuff: null,
      claimedQuests: [],
      discoveredVarieties: [],
      discoveredRoasts: [],
      shopOpen: false,
      roasterOpen: false,
      daySummaryOpen: false,
      journalOpen: false,
      backpackOpen: false,
      statusMessage: 'Save berhasil direset. Selamat memulai kembali dari Hari ke-1!',
    })
  },
}))

export function formatGameTime(timeMinutes: number): {
  clock: string
  period: string
} {
  const totalMinutes = 6 * 60 + Math.floor(timeMinutes)
  const hours = Math.floor(totalMinutes / 60)
  const mins = Math.floor((totalMinutes % 60) / 10) * 10
  const clock = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
  let period = 'Pagi'
  if (hours >= 11 && hours < 15) period = 'Siang'
  else if (hours >= 15) period = 'Sore'
  return { clock, period }
}
