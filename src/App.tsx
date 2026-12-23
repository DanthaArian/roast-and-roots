import { BackpackModal } from './components/BackpackModal'
import { DaySummaryModal } from './components/DaySummaryModal'
import { GameCanvas } from './components/GameCanvas'
import { HudOverlay } from './components/HudOverlay'
import { JournalModal } from './components/JournalModal'
import { RoasterModal } from './components/RoasterModal'
import { ShopModal } from './components/ShopModal'
import { TouchControls } from './components/TouchControls'

function App() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#2b211b]">
      <GameCanvas />
      <HudOverlay />
      <TouchControls />
      <ShopModal />
      <RoasterModal />
      <JournalModal />
      <BackpackModal />
      <DaySummaryModal />
    </main>
  )
}

export default App
