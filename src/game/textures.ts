import Phaser from 'phaser'
import {
  PALETTE,
  ROASTERY_HEIGHT_TILES,
  ROASTERY_WIDTH_TILES,
  TILE_SIZE,
} from './config'

export function generateProceduralTextures(scene: Phaser.Scene) {
  const T = TILE_SIZE

  // Grass Tile A
  const gA = scene.make.graphics({ x: 0, y: 0 })
  gA.fillStyle(PALETTE.grassLight, 1)
  gA.fillRect(0, 0, T, T)
  gA.fillStyle(PALETTE.grassBlade, 0.45)
  gA.fillRect(10, 14, 2, 6)
  gA.fillRect(13, 16, 2, 4)
  gA.fillRect(34, 30, 2, 6)
  gA.fillRect(37, 32, 2, 4)
  gA.generateTexture('grass_a', T, T)
  gA.destroy()

  // Grass Tile B
  const gB = scene.make.graphics({ x: 0, y: 0 })
  gB.fillStyle(PALETTE.grassDark, 1)
  gB.fillRect(0, 0, T, T)
  gB.fillStyle(PALETTE.grassBlade, 0.45)
  gB.fillRect(22, 10, 2, 6)
  gB.fillRect(25, 12, 2, 4)
  gB.fillRect(8, 34, 2, 5)
  gB.fillStyle(PALETTE.cream, 0.55)
  gB.fillCircle(36, 14, 2)
  gB.generateTexture('grass_b', T, T)
  gB.destroy()

  // Dirt / Cobble Path
  const path = scene.make.graphics({ x: 0, y: 0 })
  path.fillStyle(PALETTE.pathBase, 1)
  path.fillRect(0, 0, T, T)
  path.fillStyle(PALETTE.pathEdge, 0.5)
  path.fillRect(0, 0, T, 2)
  path.fillRect(0, T - 2, T, 2)
  path.fillStyle(PALETTE.pathStone, 0.8)
  path.fillRoundedRect(6, 8, 16, 12, 4)
  path.fillRoundedRect(26, 22, 16, 14, 4)
  path.fillRoundedRect(10, 30, 12, 10, 3)
  path.generateTexture('path', T, T)
  path.destroy()

  // Soil Dry
  const soilDry = scene.make.graphics({ x: 0, y: 0 })
  soilDry.fillStyle(PALETTE.woodDark, 1)
  soilDry.fillRoundedRect(1, 1, T - 2, T - 2, 6)
  soilDry.fillStyle(PALETTE.soilDry, 1)
  soilDry.fillRoundedRect(3, 3, T - 6, T - 6, 5)
  soilDry.fillStyle(PALETTE.soilDryFurrow, 1)
  soilDry.fillRect(7, 12, T - 14, 3)
  soilDry.fillRect(7, 22, T - 14, 3)
  soilDry.fillRect(7, 32, T - 14, 3)
  soilDry.generateTexture('soil_dry', T, T)
  soilDry.destroy()

  // Soil Wet
  const soilWet = scene.make.graphics({ x: 0, y: 0 })
  soilWet.fillStyle(0x2a180e, 1)
  soilWet.fillRoundedRect(1, 1, T - 2, T - 2, 6)
  soilWet.fillStyle(PALETTE.soilWet, 1)
  soilWet.fillRoundedRect(3, 3, T - 6, T - 6, 5)
  soilWet.fillStyle(PALETTE.soilWetFurrow, 1)
  soilWet.fillRect(7, 12, T - 14, 3)
  soilWet.fillRect(7, 22, T - 14, 3)
  soilWet.fillRect(7, 32, T - 14, 3)
  // Subtle water sheen dots
  soilWet.fillStyle(0x9bd2e6, 0.35)
  soilWet.fillCircle(14, 18, 2)
  soilWet.fillCircle(34, 28, 2)
  soilWet.generateTexture('soil_wet', T, T)
  soilWet.destroy()

  // Crop Stage 0: Seed mound (Arabica Kabut)
  const c0 = scene.make.graphics({ x: 0, y: 0 })
  c0.fillStyle(0x3a2417, 1)
  c0.fillEllipse(T / 2, T / 2 + 6, 22, 12)
  c0.fillStyle(0xd9c2a3, 1)
  c0.fillCircle(T / 2 - 4, T / 2 + 4, 3)
  c0.fillCircle(T / 2 + 4, T / 2 + 6, 2.5)
  c0.generateTexture('crop_0', T, T)
  c0.destroy()

  // Crop Stage 1: Sprout
  const c1 = scene.make.graphics({ x: 0, y: 0 })
  c1.fillStyle(PALETTE.leafDark, 1)
  c1.fillRect(T / 2 - 2, T / 2 - 2, 4, 14)
  c1.fillStyle(PALETTE.leafMid, 1)
  c1.fillEllipse(T / 2 - 7, T / 2 - 2, 12, 7)
  c1.fillEllipse(T / 2 + 7, T / 2 - 4, 12, 7)
  c1.fillStyle(PALETTE.leafLight, 0.8)
  c1.fillEllipse(T / 2 + 7, T / 2 - 5, 6, 3)
  c1.generateTexture('crop_1', T, T)
  c1.destroy()

  // Crop Stage 2: Young coffee bush
  const c2 = scene.make.graphics({ x: 0, y: 0 })
  c2.fillStyle(0x2a180e, 0.3)
  c2.fillEllipse(T / 2, T / 2 + 12, 28, 10)
  c2.fillStyle(PALETTE.leafDark, 1)
  c2.fillCircle(T / 2, T / 2, 14)
  c2.fillCircle(T / 2 - 8, T / 2 + 3, 10)
  c2.fillCircle(T / 2 + 8, T / 2 + 3, 10)
  c2.fillStyle(PALETTE.leafMid, 1)
  c2.fillCircle(T / 2, T / 2 - 3, 11)
  c2.fillCircle(T / 2 - 6, T / 2, 8)
  c2.fillCircle(T / 2 + 6, T / 2, 8)
  c2.fillStyle(PALETTE.leafLight, 0.9)
  c2.fillCircle(T / 2 - 4, T / 2 - 6, 4)
  c2.fillCircle(T / 2 + 5, T / 2 - 4, 3)
  c2.generateTexture('crop_2', T, T)
  c2.destroy()

  // Crop Stage 3: Mature bush with bright red Coffee Cherries
  const c3 = scene.make.graphics({ x: 0, y: 0 })
  c3.fillStyle(0x2a180e, 0.35)
  c3.fillEllipse(T / 2, T / 2 + 13, 32, 11)
  c3.fillStyle(PALETTE.leafDark, 1)
  c3.fillCircle(T / 2, T / 2 - 1, 16)
  c3.fillCircle(T / 2 - 10, T / 2 + 3, 11)
  c3.fillCircle(T / 2 + 10, T / 2 + 3, 11)
  c3.fillStyle(PALETTE.leafMid, 1)
  c3.fillCircle(T / 2, T / 2 - 4, 13)
  c3.fillCircle(T / 2 - 7, T / 2 + 1, 9)
  c3.fillCircle(T / 2 + 7, T / 2 + 1, 9)
  c3.fillStyle(PALETTE.leafLight, 0.8)
  c3.fillCircle(T / 2 - 5, T / 2 - 8, 4)
  // Coffee Cherries
  const cherries = [
    [T / 2 - 8, T / 2 + 2],
    [T / 2 + 9, T / 2 - 1],
    [T / 2 - 1, T / 2 + 6],
    [T / 2 + 4, T / 2 - 8],
    [T / 2 - 7, T / 2 - 7],
  ]
  for (const [cx, cy] of cherries) {
    c3.fillStyle(PALETTE.cherryRed, 1)
    c3.fillCircle(cx, cy, 4)
    c3.fillStyle(PALETTE.cherryHighlight, 1)
    c3.fillCircle(cx - 1, cy - 1, 1.5)
  }
  c3.generateTexture('crop_3', T, T)
  c3.destroy()

  // Player Sprite (Cozy Coffee Farmer)
  const p = scene.make.graphics({ x: 0, y: 0 })
  // Shadow
  p.fillStyle(0x2b211b, 0.35)
  p.fillEllipse(T / 2, T - 6, 24, 10)
  // Boots
  p.fillStyle(PALETTE.woodDark, 1)
  p.fillRoundedRect(16, 35, 7, 7, 2)
  p.fillRoundedRect(25, 35, 7, 7, 2)
  // Body & Cream Shirt
  p.fillStyle(PALETTE.cream, 1)
  p.fillRoundedRect(14, 21, 20, 16, 5)
  // Coffee Brown Apron
  p.fillStyle(PALETTE.woodMid, 1)
  p.fillRoundedRect(16, 24, 16, 13, 3)
  // Head
  p.fillStyle(0xf1c7a1, 1)
  p.fillCircle(T / 2, 16, 9)
  // Eyes
  p.fillStyle(0x3a271d, 1)
  p.fillCircle(T / 2 - 3, 17, 1.5)
  p.fillCircle(T / 2 + 3, 17, 1.5)
  // Straw Hat
  p.fillStyle(0xdcb46b, 1)
  p.fillEllipse(T / 2, 11, 26, 8)
  p.fillStyle(0xc89e55, 1)
  p.fillRoundedRect(16, 4, 16, 8, 4)
  // Hat Band (sage green)
  p.fillStyle(PALETTE.leafDark, 1)
  p.fillRect(16, 9, 16, 2.5)
  p.generateTexture('player', T, T)
  p.destroy()

  // Roastery / Kedai Building
  const rw = ROASTERY_WIDTH_TILES * T
  const rh = ROASTERY_HEIGHT_TILES * T
  const r = scene.make.graphics({ x: 0, y: 0 })
  // Foundation shadow
  r.fillStyle(0x2b211b, 0.35)
  r.fillRoundedRect(6, rh - 10, rw - 12, 12, 6)
  // Stone base
  r.fillStyle(0x8c7b6b, 1)
  r.fillRect(10, rh - 18, rw - 20, 14)
  // Wooden walls
  r.fillStyle(PALETTE.cream, 1)
  r.fillRect(12, 34, rw - 24, rh - 50)
  // Wood timber framing
  r.fillStyle(PALETTE.woodDark, 1)
  r.fillRect(12, 34, 8, rh - 48)
  r.fillRect(rw - 20, 34, 8, rh - 48)
  // Warm Coffee Shop Door
  r.fillStyle(PALETTE.woodMid, 1)
  r.fillRoundedRect(rw / 2 - 16, rh - 42, 32, 32, 4)
  r.fillStyle(0xffe09c, 1)
  r.fillRect(rw / 2 - 9, rh - 35, 18, 12)
  r.fillStyle(0xffe8a8, 1)
  r.fillCircle(rw / 2 + 10, rh - 24, 2)
  // Cozy Windows
  r.fillStyle(0xffe09c, 1)
  r.fillRoundedRect(30, 50, 32, 22, 3)
  r.fillRoundedRect(rw - 62, 50, 32, 22, 3)
  r.lineStyle(3, PALETTE.woodDark, 1)
  r.strokeRoundedRect(30, 50, 32, 22, 3)
  r.strokeRoundedRect(rw - 62, 50, 32, 22, 3)
  // Roof
  r.fillStyle(PALETTE.woodDark, 1)
  r.fillRoundedRect(2, 4, rw - 4, 34, 8)
  r.fillStyle(PALETTE.woodMid, 1)
  r.fillRoundedRect(6, 6, rw - 12, 24, 6)
  // Striped Coffee Awning
  const stripeW = 16
  for (let x = 14; x < rw - 14; x += stripeW) {
    const isDark = Math.floor((x - 14) / stripeW) % 2 === 0
    r.fillStyle(isDark ? PALETTE.cherryRed : PALETTE.cream, 1)
    r.fillRect(x, 34, Math.min(stripeW, rw - 14 - x), 12)
  }
  // Coffee Cup Signboard
  r.fillStyle(PALETTE.woodDark, 1)
  r.fillRoundedRect(rw / 2 - 22, 10, 44, 22, 5)
  r.fillStyle(PALETTE.cream, 1)
  r.fillRoundedRect(rw / 2 - 8, 16, 14, 11, 2)
  r.lineStyle(2, PALETTE.cream, 1)
  r.strokeCircle(rw / 2 + 8, 21, 3.5)
  r.generateTexture('roastery', rw, rh)
  r.destroy()

  // Decorative Shade Tree
  const tr = scene.make.graphics({ x: 0, y: 0 })
  tr.fillStyle(0x2b211b, 0.25)
  tr.fillEllipse(T / 2, T - 6, 30, 12)
  tr.fillStyle(PALETTE.woodMid, 1)
  tr.fillRect(T / 2 - 5, T / 2 + 6, 10, 16)
  tr.fillStyle(PALETTE.leafDark, 1)
  tr.fillCircle(T / 2, T / 2 - 4, 18)
  tr.fillStyle(PALETTE.leafMid, 1)
  tr.fillCircle(T / 2 - 4, T / 2 - 8, 13)
  tr.fillCircle(T / 2 + 6, T / 2 - 2, 10)
  tr.fillStyle(PALETTE.leafLight, 0.75)
  tr.fillCircle(T / 2 - 6, T / 2 - 12, 6)
  tr.generateTexture('tree', T, T)
  tr.destroy()

  // Crop Stage 3 (Robusta Bukit): deeper leaves with rich purple-red cherries
  const cr3 = scene.make.graphics({ x: 0, y: 0 })
  cr3.fillStyle(0x2a180e, 0.35)
  cr3.fillEllipse(T / 2, T / 2 + 13, 32, 11)
  cr3.fillStyle(0x2c5234, 1)
  cr3.fillCircle(T / 2, T / 2 - 1, 16)
  cr3.fillCircle(T / 2 - 10, T / 2 + 3, 11)
  cr3.fillCircle(T / 2 + 10, T / 2 + 3, 11)
  cr3.fillStyle(0x3f6e44, 1)
  cr3.fillCircle(T / 2, T / 2 - 4, 13)
  cr3.fillCircle(T / 2 - 7, T / 2 + 1, 9)
  cr3.fillCircle(T / 2 + 7, T / 2 + 1, 9)
  const rCherries = [
    [T / 2 - 8, T / 2 + 2],
    [T / 2 + 9, T / 2 - 1],
    [T / 2 - 1, T / 2 + 6],
    [T / 2 + 4, T / 2 - 8],
    [T / 2 - 7, T / 2 - 7],
    [T / 2 + 1, T / 2 - 1],
  ]
  for (const [cx, cy] of rCherries) {
    cr3.fillStyle(0x8e2a4c, 1)
    cr3.fillCircle(cx, cy, 4)
    cr3.fillStyle(0xd96b8f, 1)
    cr3.fillCircle(cx - 1, cy - 1, 1.5)
  }
  cr3.generateTexture('crop_robusta_3', T, T)
  cr3.destroy()

  // Roaster Station (brass & coffee-brown drum roaster)
  const ro = scene.make.graphics({ x: 0, y: 0 })
  ro.fillStyle(0x2b211b, 0.35)
  ro.fillEllipse(T / 2, T - 5, 34, 12)
  // Stand base
  ro.fillStyle(PALETTE.woodDark, 1)
  ro.fillRoundedRect(8, 28, 32, 16, 4)
  // Brass drum
  ro.fillStyle(0xb8864b, 1)
  ro.fillRoundedRect(10, 12, 28, 20, 6)
  ro.fillStyle(0xd9ad73, 0.85)
  ro.fillRoundedRect(14, 15, 20, 6, 3)
  // Chimney pipe
  ro.fillStyle(0x4b3d35, 1)
  ro.fillRect(30, 3, 6, 12)
  // Glowing ember window
  ro.fillStyle(0xff8c42, 1)
  ro.fillCircle(24, 24, 4)
  ro.fillStyle(0xffe066, 1)
  ro.fillCircle(24, 24, 2)
  ro.generateTexture('roaster', T, T)
  ro.destroy()

  // NPC Helper
  const drawNpc = (key: string, shirt: number, hair: number, hat?: number) => {
    const n = scene.make.graphics({ x: 0, y: 0 })
    n.fillStyle(0x2b211b, 0.32)
    n.fillEllipse(T / 2, T - 6, 22, 9)
    n.fillStyle(PALETTE.woodDark, 1)
    n.fillRoundedRect(16, 35, 7, 7, 2)
    n.fillRoundedRect(25, 35, 7, 7, 2)
    n.fillStyle(shirt, 1)
    n.fillRoundedRect(14, 21, 20, 16, 5)
    n.fillStyle(0xf1c7a1, 1)
    n.fillCircle(T / 2, 16, 9)
    n.fillStyle(hair, 1)
    n.fillRoundedRect(15, 7, 18, 7, 4)
    if (hat !== undefined) {
      n.fillStyle(hat, 1)
      n.fillEllipse(T / 2, 10, 24, 7)
    }
    n.fillStyle(0x3a271d, 1)
    n.fillCircle(T / 2 - 3, 17, 1.5)
    n.fillCircle(T / 2 + 3, 17, 1.5)
    n.generateTexture(key, T, T)
    n.destroy()
  }

  drawNpc('npc_darma', 0x754f38, 0x8f8a83, 0x5c3d2e)
  drawNpc('npc_nadia', 0xc83e3b, 0x3b2315)
  drawNpc('npc_raka', 0x3a6b41, 0x2b211b, 0x6b4c3b)

  // Decorative Bush
  const bu = scene.make.graphics({ x: 0, y: 0 })
  bu.fillStyle(0x2b211b, 0.2)
  bu.fillEllipse(T / 2, T - 10, 28, 10)
  bu.fillStyle(PALETTE.leafDark, 1)
  bu.fillCircle(T / 2 - 7, T / 2 + 5, 10)
  bu.fillCircle(T / 2 + 7, T / 2 + 6, 9)
  bu.fillCircle(T / 2, T / 2 + 1, 11)
  bu.fillStyle(PALETTE.leafMid, 1)
  bu.fillCircle(T / 2 - 2, T / 2, 8)
  bu.fillCircle(T / 2 + 5, T / 2 + 3, 6)
  bu.fillStyle(PALETTE.leafLight, 0.75)
  bu.fillCircle(T / 2 - 5, T / 2 - 3, 3.5)
  bu.generateTexture('bush', T, T)
  bu.destroy()

  // Small Pebbles / Stones
  const peb = scene.make.graphics({ x: 0, y: 0 })
  peb.fillStyle(0x9b8f82, 0.85)
  peb.fillEllipse(18, 28, 12, 8)
  peb.fillEllipse(30, 24, 9, 6)
  peb.fillStyle(0xd9cfc3, 0.9)
  peb.fillEllipse(16, 26, 6, 4)
  peb.fillEllipse(29, 23, 4, 2.5)
  peb.generateTexture('pebble', T, T)
  peb.destroy()

  // Subtle Wildflowers
  const fl = scene.make.graphics({ x: 0, y: 0 })
  fl.fillStyle(PALETTE.cream, 0.9)
  fl.fillCircle(14, 18, 2.5)
  fl.fillCircle(32, 30, 2.2)
  fl.fillCircle(24, 14, 2)
  fl.fillStyle(0xe8c468, 0.95)
  fl.fillCircle(14, 18, 1.1)
  fl.fillCircle(32, 30, 1)
  fl.fillCircle(24, 14, 0.9)
  fl.generateTexture('flower', T, T)
  fl.destroy()

  // Mimi (Kucing Kedai) — cozy ginger/cream café cat
  const cat = scene.make.graphics({ x: 0, y: 0 })
  cat.fillStyle(0x2b211b, 0.25)
  cat.fillEllipse(T / 2, T - 12, 20, 7)
  // Tail
  cat.lineStyle(3, 0xd99b52, 1)
  cat.strokeEllipse(T / 2 + 9, T / 2 + 5, 10, 6)
  // Body
  cat.fillStyle(0xd99b52, 1)
  cat.fillEllipse(T / 2, T / 2 + 7, 16, 12)
  cat.fillStyle(PALETTE.cream, 0.9)
  cat.fillEllipse(T / 2, T / 2 + 9, 9, 6)
  // Head
  cat.fillStyle(0xd99b52, 1)
  cat.fillCircle(T / 2, T / 2 - 2, 7.5)
  // Ears
  cat.fillTriangle(T / 2 - 6, T / 2 - 6, T / 2 - 2, T / 2 - 13, T / 2, T / 2 - 7)
  cat.fillTriangle(T / 2 + 6, T / 2 - 6, T / 2 + 2, T / 2 - 13, T / 2, T / 2 - 7)
  // Eyes & tiny nose
  cat.fillStyle(0x3a271d, 1)
  cat.fillCircle(T / 2 - 2.5, T / 2 - 2, 1.2)
  cat.fillCircle(T / 2 + 2.5, T / 2 - 2, 1.2)
  cat.fillStyle(0xf27b78, 1)
  cat.fillCircle(T / 2, T / 2 + 0.5, 1.1)
  cat.generateTexture('cat_mimi', T, T)
  cat.destroy()

  // Soft ellipse ground shadow
  const sh = scene.make.graphics({ x: 0, y: 0 })
  sh.fillStyle(0x2b211b, 0.28)
  sh.fillEllipse(20, 8, 28, 11)
  sh.generateTexture('shadow', 40, 16)
  sh.destroy()

  // Small floating Coffee Cherry icon (harvest feedback)
  const ci = scene.make.graphics({ x: 0, y: 0 })
  ci.fillStyle(PALETTE.leafDark, 1)
  ci.fillRect(9, 2, 2, 6)
  ci.fillStyle(PALETTE.cherryRed, 1)
  ci.fillCircle(7, 10, 4.5)
  ci.fillCircle(13, 10, 4.5)
  ci.fillStyle(PALETTE.cherryHighlight, 0.9)
  ci.fillCircle(6, 9, 1.6)
  ci.fillCircle(12, 9, 1.6)
  ci.generateTexture('cherry_icon', 20, 18)
  ci.destroy()

  // Procedural Player Walk Cycle Frames (alternating boots)
  const drawPlayerFrame = (key: string, leftBootY: number, rightBootY: number, bobY: number) => {
    const pf = scene.make.graphics({ x: 0, y: 0 })
    // Boots
    pf.fillStyle(PALETTE.woodDark, 1)
    pf.fillRoundedRect(16, leftBootY, 7, 7, 2)
    pf.fillRoundedRect(25, rightBootY, 7, 7, 2)
    // Cream Shirt
    pf.fillStyle(PALETTE.cream, 1)
    pf.fillRoundedRect(14, 21 + bobY, 20, 16, 5)
    // Coffee Brown Apron
    pf.fillStyle(PALETTE.woodMid, 1)
    pf.fillRoundedRect(16, 24 + bobY, 16, 13, 3)
    // Head
    pf.fillStyle(0xf1c7a1, 1)
    pf.fillCircle(T / 2, 16 + bobY, 9)
    // Eyes
    pf.fillStyle(0x3a271d, 1)
    pf.fillCircle(T / 2 - 3, 17 + bobY, 1.5)
    pf.fillCircle(T / 2 + 3, 17 + bobY, 1.5)
    // Straw Hat
    pf.fillStyle(0xdcb46b, 1)
    pf.fillEllipse(T / 2, 11 + bobY, 26, 8)
    pf.fillStyle(0xc89e55, 1)
    pf.fillRoundedRect(16, 4 + bobY, 16, 8, 4)
    // Hat Band (sage green)
    pf.fillStyle(PALETTE.leafDark, 1)
    pf.fillRect(16, 9 + bobY, 16, 2.5)
    pf.generateTexture(key, T, T)
    pf.destroy()
  }

  drawPlayerFrame('player_walk_1', 33, 37, -1)
  drawPlayerFrame('player_walk_2', 37, 33, -1)

  // House, bed and cup are procedural so the game remains self-contained.
  const house = scene.make.graphics({ x: 0, y: 0 })
  house.fillStyle(0x2b211b, 0.3); house.fillEllipse(48, 92, 82, 16)
  house.fillStyle(PALETTE.woodMid, 1); house.fillRoundedRect(8, 30, 80, 62, 8)
  house.fillStyle(0x8e5b42, 1); house.fillTriangle(2, 34, 48, 2, 94, 34)
  house.fillStyle(PALETTE.cream, 1); house.fillRect(18, 44, 22, 18); house.fillRect(56, 44, 22, 18)
  house.fillStyle(0xffd98a, 1); house.fillRect(21, 47, 16, 12); house.fillRect(59, 47, 16, 12)
  house.fillStyle(PALETTE.woodDark, 1); house.fillRoundedRect(39, 60, 18, 32, 3)
  house.fillStyle(0xffe8a8, 1); house.fillCircle(53, 77, 2)
  house.generateTexture('grandpa_house', 96, 100); house.destroy()
  const bed = scene.make.graphics({ x: 0, y: 0 })
  bed.fillStyle(0x2b211b, .25); bed.fillEllipse(30, 36, 52, 10)
  bed.fillStyle(PALETTE.woodDark, 1); bed.fillRoundedRect(4, 10, 52, 26, 4)
  bed.fillStyle(0xf0c8b5, 1); bed.fillRoundedRect(8, 14, 44, 18, 4)
  bed.fillStyle(0xf6eee0, 1); bed.fillRoundedRect(10, 15, 18, 10, 3)
  bed.generateTexture('house_bed', 60, 42); bed.destroy()
  const cup = scene.make.graphics({ x: 0, y: 0 })
  cup.fillStyle(PALETTE.woodDark, 1); cup.fillRoundedRect(4, 6, 14, 10, 3)
  cup.lineStyle(2, PALETTE.woodDark, 1); cup.strokeCircle(19, 11, 4)
  cup.fillStyle(0x4b3224, 1); cup.fillCircle(11, 9, 4)
  cup.generateTexture('coffee_cup_icon', 24, 20); cup.destroy()
}
