import { useGameStore } from '../store/gameStore'

export interface TouchBridge {
  dx: number
  dy: number
  interact: () => void
}

declare global {
  interface Window {
    __roastTouch?: TouchBridge
  }
}

export function TouchControls() {
  const shopOpen = useGameStore((s) => s.shopOpen)
  const roasterOpen = useGameStore((s) => s.roasterOpen)
  const journalOpen = useGameStore((s) => s.journalOpen)
  const backpackOpen = useGameStore((s) => s.backpackOpen)
  const daySummaryOpen = useGameStore((s) => s.daySummaryOpen)

  if (shopOpen || roasterOpen || journalOpen || backpackOpen || daySummaryOpen) {
    return null
  }

  const setDir = (dx: number, dy: number) => {
    if (window.__roastTouch) {
      window.__roastTouch.dx = dx
      window.__roastTouch.dy = dy
    }
  }

  const handleAction = () => {
    window.__roastTouch?.interact()
  }

  const btnCls =
    'flex h-10 w-10 items-center justify-center rounded-xl bg-[#4b3224]/70 text-base text-[#f6eee0] active:bg-[#6b4c3b]'

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-10 flex items-end justify-between px-4 md:hidden">
      {/* D-Pad */}
      <div className="pointer-events-auto grid grid-cols-3 gap-1">
        <div />
        <button
          type="button"
          className={btnCls}
          onPointerDown={() => setDir(0, -1)}
          onPointerUp={() => setDir(0, 0)}
          onPointerLeave={() => setDir(0, 0)}
          aria-label="Atas"
        >
          ▲
        </button>
        <div />
        <button
          type="button"
          className={btnCls}
          onPointerDown={() => setDir(-1, 0)}
          onPointerUp={() => setDir(0, 0)}
          onPointerLeave={() => setDir(0, 0)}
          aria-label="Kiri"
        >
          ◀
        </button>
        <div />
        <button
          type="button"
          className={btnCls}
          onPointerDown={() => setDir(1, 0)}
          onPointerUp={() => setDir(0, 0)}
          onPointerLeave={() => setDir(0, 0)}
          aria-label="Kanan"
        >
          ▶
        </button>
        <div />
        <button
          type="button"
          className={btnCls}
          onPointerDown={() => setDir(0, 1)}
          onPointerUp={() => setDir(0, 0)}
          onPointerLeave={() => setDir(0, 0)}
          aria-label="Bawah"
        >
          ▼
        </button>
        <div />
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={handleAction}
        className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#f6eee0]/70 bg-[#c83e3b]/85 text-xs font-extrabold text-[#f6eee0] shadow-lg active:scale-95"
      >
        AKSI
      </button>
    </div>
  )
}
