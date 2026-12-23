import { useState } from 'react'
import { sound } from '../game/audio'
import {
  CHERRY_SELL_PRICE,
  ROAST_PRICES,
  SEED_LABELS,
  SEED_PRICES,
  SEED_YIELDS,
  type SeedType,
  UPGRADE_INFO,
  type UpgradeKey,
  useGameStore,
} from '../store/gameStore'

export function ShopModal() {
  const open = useGameStore((s) => s.shopOpen)
  const coins = useGameStore((s) => s.coins)
  const seeds = useGameStore((s) => s.seeds)
  const coffeeCherries = useGameStore((s) => s.coffeeCherries)
  const upgrades = useGameStore((s) => s.upgrades)
  const buySeed = useGameStore((s) => s.buySeed)
  const buyUpgrade = useGameStore((s) => s.buyUpgrade)
  const sellAllCherries = useGameStore((s) => s.sellAllCherries)
  const setShopOpen = useGameStore((s) => s.setShopOpen)

  const [tab, setTab] = useState<'seeds' | 'upgrades'>('seeds')

  if (!open) return null

  const seedKeys: SeedType[] = ['arabica', 'robusta', 'liberica', 'geisha']
  const upgradeKeys: UpgradeKey[] = ['compost', 'stabilizer', 'wideWater']

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="hud-panel w-full max-w-md rounded-3xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#3a271d]">
              Kedai Roast &amp; Roots
            </h2>
            <p className="text-xs text-[#6b4c3b]">
              Coins: <strong>{coins}🪙</strong> • Bibit, Upgrade &amp; Jual
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShopOpen(false)}
            className="cursor-pointer rounded-full bg-[#6b4c3b]/15 px-2.5 py-1 text-xs font-bold hover:bg-[#6b4c3b]/25"
          >
            Tutup
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-3 flex gap-2 rounded-2xl bg-[#6b4c3b]/10 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('seeds')}
            className={`flex-1 cursor-pointer rounded-xl py-1.5 transition ${
              tab === 'seeds' ? 'bg-[#6b4c3b] text-[#f6eee0]' : 'text-[#3a271d]'
            }`}
          >
            🌱 Bibit Kopi
          </button>
          <button
            type="button"
            onClick={() => setTab('upgrades')}
            className={`flex-1 cursor-pointer rounded-xl py-1.5 transition ${
              tab === 'upgrades' ? 'bg-[#6b4c3b] text-[#f6eee0]' : 'text-[#3a271d]'
            }`}
          >
            ✨ Upgrade
          </button>
        </div>

        {tab === 'seeds' ? (
          <>
            <div className="mb-3 grid grid-cols-2 gap-2 rounded-2xl bg-[#6b4c3b]/10 p-2.5 text-[11px]">
              <div>
                <div className="opacity-75">Cherry Mentah</div>
                <div className="font-bold text-[#6b4c3b]">{CHERRY_SELL_PRICE} Coins</div>
              </div>
              <div>
                <div className="opacity-75">Hasil Sangrai</div>
                <div className="font-bold text-[#3a6b41]">
                  L {ROAST_PRICES.light} • M {ROAST_PRICES.medium} • D {ROAST_PRICES.dark}
                </div>
              </div>
            </div>

            <div className="mb-3 max-h-56 space-y-2 overflow-y-auto pr-1">
              {seedKeys.map((seed) => {
                const price = SEED_PRICES[seed]
                return (
                  <div
                    key={seed}
                    className="flex items-center justify-between rounded-2xl border border-[#6b4c3b]/25 bg-white/60 px-3 py-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#3a271d]">
                        {SEED_LABELS[seed]}{' '}
                        <span className="opacity-65">({seeds[seed]})</span>
                      </div>
                      <div className="text-[11px] text-[#6b4c3b]">
                        Panen: {SEED_YIELDS[seed]} Cherry
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={coins < price}
                      onClick={() => {
                        if (buySeed(seed, 1)) sound.playClick()
                      }}
                      className="cursor-pointer rounded-xl bg-[#3a6b41] px-3 py-1.5 text-xs font-bold text-[#f6eee0] transition hover:bg-[#2f5835] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Beli ({price}🪙)
                    </button>
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <div className="mb-3 space-y-2">
            {upgradeKeys.map((key) => {
              const info = UPGRADE_INFO[key]
              const owned = upgrades[key] > 0
              return (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-2xl border border-[#6b4c3b]/25 bg-white/60 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-bold text-[#3a271d]">{info.name}</div>
                    <div className="text-[11px] text-[#6b4c3b]">{info.desc}</div>
                  </div>
                  <button
                    type="button"
                    disabled={owned || coins < info.cost}
                    onClick={() => {
                      if (buyUpgrade(key)) sound.playUpgrade()
                    }}
                    className="cursor-pointer rounded-xl bg-[#6b4c3b] px-3 py-1.5 text-xs font-bold text-[#f6eee0] transition hover:bg-[#52392b] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {owned ? 'Dimiliki ✓' : `${info.cost}🪙`}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {/* Sell Raw Cherries */}
        <div className="flex items-center justify-between border-t border-[#6b4c3b]/20 pt-3">
          <div className="text-xs">
            Mentah: <strong>{coffeeCherries} Cherry</strong>
          </div>
          <button
            type="button"
            disabled={coffeeCherries <= 0}
            onClick={() => {
              if (sellAllCherries() > 0) sound.playSell()
            }}
            className="cursor-pointer rounded-xl bg-[#c83e3b] px-4 py-2 text-xs font-bold text-[#f6eee0] transition hover:bg-[#b03230] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Jual Semua (+{coffeeCherries * CHERRY_SELL_PRICE} Coins)
          </button>
        </div>
      </div>
    </div>
  )
}
