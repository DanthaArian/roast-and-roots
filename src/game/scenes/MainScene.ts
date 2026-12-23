import Phaser from 'phaser'
import {
  FARM_ORIGIN_COL,
  FARM_ORIGIN_ROW,
  FARM_SIZE,
  GAME_HEIGHT,
  GAME_WIDTH,
  GROWTH_STAGE_DURATION_MS,
  MAP_COLS,
  MAP_ROWS,
  NPC_COL,
  NPC_ROW,
  ROASTER_COL,
  ROASTER_ROW,
  ROASTERY_COL,
  ROASTERY_HEIGHT_TILES,
  ROASTERY_ROW,
  ROASTERY_WIDTH_TILES,
  TILE_SIZE,
} from '../config'
import { generateProceduralTextures } from '../textures'
import {
  isFestivalDay,
  ROAST_LABELS,
  SEED_LABELS,
  SEED_YIELDS,
  type SeedType,
  useGameStore,
} from '../../store/gameStore'
import { sound } from '../audio'

interface PlotState {
  col: number
  row: number
  planted: boolean
  seedType: SeedType
  watered: boolean
  stage: number // 0 = seed, 1 = sprout, 2 = growing, 3 = mature cherry
  growthMs: number
  soilSprite: Phaser.GameObjects.Image
  cropSprite: Phaser.GameObjects.Image
}

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Image
  private playerShadow!: Phaser.GameObjects.Image
  private walkTimer = 0
  private walkFrame = 0
  private dustTimer = 0
  private facing = { x: 0, y: 1 }
  private highlightRect!: Phaser.GameObjects.Rectangle
  private hoverRect!: Phaser.GameObjects.Rectangle
  private shopLabel!: Phaser.GameObjects.Text
  private roasterLabel!: Phaser.GameObjects.Text
  private promptText!: Phaser.GameObjects.Text
  private npcSprite!: Phaser.GameObjects.Image
  private npcBubble!: Phaser.GameObjects.Text
  private mimiSprite!: Phaser.GameObjects.Image
  private buffAura!: Phaser.GameObjects.Arc
  private lightOverlay!: Phaser.GameObjects.Rectangle
  private weatherOverlay!: Phaser.GameObjects.Rectangle
  private rainLines: Phaser.GameObjects.Rectangle[] = []
  private lastWeather: 'sunny' | 'rainy' = 'sunny'
  private smokeTimer = 0
  private festivalTimer = 0
  private plots: PlotState[] = []
  private keys!: {
    W: Phaser.Input.Keyboard.Key
    A: Phaser.Input.Keyboard.Key
    S: Phaser.Input.Keyboard.Key
    D: Phaser.Input.Keyboard.Key
    SPACE: Phaser.Input.Keyboard.Key
    E: Phaser.Input.Keyboard.Key
    ONE: Phaser.Input.Keyboard.Key
    TWO: Phaser.Input.Keyboard.Key
    THREE: Phaser.Input.Keyboard.Key
  }
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private interactCooldown = 0
  private timeAccumulator = 0
  private lastSipId = 0

  constructor() {
    super({ key: 'MainScene' })
  }

  create() {
    generateProceduralTextures(this)
    this.buildMap()
    this.buildPlots()
    this.buildInteractiveProps()
    this.buildHouse()
    this.buildPlayer()
    this.buildWeatherOverlay()
    this.setupInput()
  }

  private buildMap() {
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const key = (row + col) % 2 === 0 ? 'grass_a' : 'grass_b'
        this.add
          .image(col * TILE_SIZE + TILE_SIZE / 2, row * TILE_SIZE + TILE_SIZE / 2, key)
          .setDepth(0)
      }
    }

    // Cobble path connecting Farm entrance -> Kedai -> NPC area -> Roaster
    const pathTiles: Array<[number, number]> = [
      // Vertical connector from farm entrance to Kedai door
      [7, 3], [8, 3],
      // Horizontal promenade connecting NPC (col 5), Kedai (cols 6-9), and Roaster (col 10)
      [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2],
      // Slight step down under NPC & Roaster for cozy breathing room
      [5, 3], [10, 3],
    ]
    for (const [col, row] of pathTiles) {
      this.add
        .image(col * TILE_SIZE + TILE_SIZE / 2, row * TILE_SIZE + TILE_SIZE / 2, 'path')
        .setDepth(1)
    }

    // Roastery / Kedai Building
    const roasteryX =
      ROASTERY_COL * TILE_SIZE + (ROASTERY_WIDTH_TILES * TILE_SIZE) / 2
    const roasteryY =
      ROASTERY_ROW * TILE_SIZE + (ROASTERY_HEIGHT_TILES * TILE_SIZE) / 2
    this.add.image(roasteryX, roasteryY, 'roastery').setDepth(2)

    this.shopLabel = this.add
      .text(roasteryX, roasteryY + 56, 'Kedai Roast & Roots', {
        fontSize: '11px',
        fontFamily: 'ui-rounded, system-ui, sans-serif',
        fontStyle: 'bold',
        color: '#3a271d',
        backgroundColor: '#f6eee0dd',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(3)
      .setAlpha(0.52)

    // Subtle wildflowers & pebbles scattered on grass
    const flowers: Array<[number, number]> = [
      [3.3, 4.4], [12.4, 5.2], [3.8, 7.6], [12.1, 8.2], [4.2, 2.3], [11.8, 2.6],
    ]
    for (const [col, row] of flowers) {
      this.add
        .image(col * TILE_SIZE, row * TILE_SIZE, 'flower')
        .setDepth(1)
        .setAlpha(0.85)
    }

    const pebbles: Array<[number, number]> = [
      [4.5, 4.2], [11.6, 4.6], [3.2, 6.2], [12.8, 7.1], [6.4, 3.6], [9.6, 3.6],
    ]
    for (const [col, row] of pebbles) {
      this.add
        .image(col * TILE_SIZE, row * TILE_SIZE, 'pebble')
        .setDepth(1)
        .setScale(0.9)
    }

    // Bushes around corners
    const bushes: Array<[number, number, number]> = [
      [2.6, 2.2, 0.9], [12.7, 2.1, 0.85], [2.4, 5.1, 1.0],
      [13.4, 4.8, 0.95], [3.5, 9.4, 0.9], [12.3, 9.5, 0.85],
    ]
    for (const [col, row, scale] of bushes) {
      this.add
        .image(col * TILE_SIZE, row * TILE_SIZE, 'bush')
        .setDepth(2)
        .setScale(scale)
    }

    // Varied border trees (organic offset & scale)
    const treeCoords: Array<[number, number, number]> = [
      [0.6, 0.7, 1.08], [1.6, 0.5, 0.92], [2.7, 0.8, 1.0],
      [13.4, 0.6, 1.06], [14.5, 0.9, 0.95], [15.4, 0.6, 1.02],
      [0.5, 2.1, 0.95], [15.5, 2.2, 1.05],
      [0.8, 4.0, 1.08], [15.2, 4.1, 0.9],
      [0.6, 6.5, 0.96], [15.4, 6.7, 1.06],
      [0.7, 9.2, 1.1], [1.8, 10.1, 0.92], [14.2, 10.2, 0.96], [15.3, 9.3, 1.05],
      [2.9, 10.3, 0.88], [13.1, 10.0, 0.9],
    ]
    for (const [col, row, scale] of treeCoords) {
      const tree = this.add
        .image(col * TILE_SIZE, row * TILE_SIZE, 'tree')
        .setDepth(2)
        .setScale(scale)
      // Gentle staggered mountain-breeze sway
      this.tweens.add({
        targets: tree,
        angle: 1.8,
        duration: 2400 + Math.random() * 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: Math.random() * 800,
      })
    }
  }

  private buildPlots() {
    // Cozy wooden border framing the 6x6 garden area
    const frameX = FARM_ORIGIN_COL * TILE_SIZE + (FARM_SIZE * TILE_SIZE) / 2
    const frameY = FARM_ORIGIN_ROW * TILE_SIZE + (FARM_SIZE * TILE_SIZE) / 2
    const frameW = FARM_SIZE * TILE_SIZE + 14
    const frameH = FARM_SIZE * TILE_SIZE + 14
    this.add
      .rectangle(frameX, frameY, frameW, frameH, 0x6b4c3b, 0.32)
      .setStrokeStyle(3, 0x5c3d2e, 0.75)
      .setDepth(1)

    this.plots = []
    for (let r = 0; r < FARM_SIZE; r++) {
      for (let c = 0; c < FARM_SIZE; c++) {
        const col = FARM_ORIGIN_COL + c
        const row = FARM_ORIGIN_ROW + r
        const x = col * TILE_SIZE + TILE_SIZE / 2
        const y = row * TILE_SIZE + TILE_SIZE / 2

        const soilSprite = this.add.image(x, y, 'soil_dry').setDepth(2)
        const cropSprite = this.add.image(x, y - 4, 'crop_0').setDepth(3).setVisible(false)

        this.plots.push({
          col,
          row,
          planted: false,
          seedType: 'arabica',
          watered: false,
          stage: 0,
          growthMs: 0,
          soilSprite,
          cropSprite,
        })
      }
    }
  }

  private buildInteractiveProps() {
    // Roaster Station
    const rx = ROASTER_COL * TILE_SIZE + TILE_SIZE / 2
    const ry = ROASTER_ROW * TILE_SIZE + TILE_SIZE / 2
    this.add.image(rx, ry, 'roaster').setDepth(3)
    this.roasterLabel = this.add
      .text(rx, ry + 30, 'Roaster', {
        fontSize: '10px',
        fontFamily: 'ui-rounded, system-ui, sans-serif',
        fontStyle: 'bold',
        color: '#f6eee0',
        backgroundColor: '#4b3224cc',
        padding: { x: 5, y: 1 },
      })
      .setOrigin(0.5)
      .setDepth(4)
      .setAlpha(0.52)

    // Active Daily NPC Customer
    const nx = NPC_COL * TILE_SIZE + TILE_SIZE / 2
    const ny = NPC_ROW * TILE_SIZE + TILE_SIZE / 2
    this.add.image(nx, ny + 18, 'shadow').setDepth(3).setScale(0.8)
    this.npcSprite = this.add.image(nx, ny, 'npc_darma').setDepth(4)
    this.tweens.add({
      targets: this.npcSprite,
      y: ny - 2.5,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
    this.npcBubble = this.add
      .text(nx, ny - 34, '', {
        fontSize: '10px',
        fontFamily: 'ui-rounded, system-ui, sans-serif',
        fontStyle: 'bold',
        color: '#3a271d',
        backgroundColor: '#f6eee0ee',
        padding: { x: 6, y: 2 },
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(12)
    this.tweens.add({
      targets: this.npcBubble,
      y: ny - 38,
      duration: 1350,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    this.promptText = this.add
      .text(0, 0, '', {
        fontSize: '12px',
        fontFamily: 'ui-rounded, system-ui, sans-serif',
        color: '#f6eee0',
        backgroundColor: '#6b4c3bee',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(15)
      .setVisible(false)

    // Mimi (Kucing Kedai) resting near the Roaster/Kedai corner
    const mx = 9.4 * TILE_SIZE
    const my = 3.25 * TILE_SIZE
    this.add.image(mx, my + 12, 'shadow').setDepth(3).setScale(0.65)
    this.mimiSprite = this.add
      .image(mx, my, 'cat_mimi')
      .setDepth(4)
      .setScale(0.95)
      .setInteractive({ useHandCursor: true })
    this.tweens.add({
      targets: this.mimiSprite,
      scaleY: 1.03,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
    this.mimiSprite.on('pointerdown', () => {
      const store = useGameStore.getState()
      if (store.isAnyModalOpen()) return
      sound.playMeow()
      this.tweens.add({
        targets: this.mimiSprite,
        scaleX: 1.18,
        scaleY: 0.84,
        duration: 90,
        yoyo: true,
        ease: 'Quad.easeOut',
      })
      this.spawnFloatingText(mx, my - 22, 'Meong~ ♥', '#ffe8a8')
      store.setStatusMessage('Mimi (Kucing Kedai): "Meong~ Semangat menyeduh kopi hari ini!"')
    })
  }

  private buildPlayer() {
    const startX = 7.5 * TILE_SIZE + TILE_SIZE / 2
    const startY = 3 * TILE_SIZE + TILE_SIZE / 2
    this.playerShadow = this.add.image(startX, startY + 18, 'shadow').setDepth(4).setScale(0.85)
    this.player = this.add.image(startX, startY, 'player').setDepth(5)
    this.buffAura = this.add
      .circle(startX, startY + 8, 22, 0xffe066, 0.22)
      .setStrokeStyle(2, 0xffe066, 0.65)
      .setDepth(4)
      .setVisible(false)
    this.tweens.add({
      targets: this.player,
      scaleY: 1.04,
      scaleX: 0.98,
      duration: 850,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    this.highlightRect = this.add
      .rectangle(startX, startY + TILE_SIZE, TILE_SIZE - 4, TILE_SIZE - 4)
      .setStrokeStyle(3, 0xffe8a8, 0.95)
      .setFillStyle(0xf6eee0, 0.16)
      .setDepth(4)

    this.hoverRect = this.add
      .rectangle(0, 0, TILE_SIZE - 2, TILE_SIZE - 2)
      .setStrokeStyle(2, 0xf6eee0, 0.65)
      .setFillStyle(0xffe8a8, 0.1)
      .setDepth(4)
      .setVisible(false)
  }

  private buildHouse() {
    const x = 13.5 * TILE_SIZE, y = 6.1 * TILE_SIZE
    this.add.image(x, y, 'grandpa_house').setDepth(3).setScale(.95)
    this.add.text(x, y + 56, 'Rumah Kakek', { fontSize: '11px', fontStyle: 'bold', color: '#3a271d', backgroundColor: '#f6eee0dd', padding: { x: 6, y: 2 } }).setOrigin(.5).setDepth(4)
  }

  private buildWeatherOverlay() {
    this.lightOverlay = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xffd29d, 0.08)
      .setDepth(17)

    this.weatherOverlay = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x3a4a5e, 0.16)
      .setDepth(18)
      .setVisible(false)

    this.rainLines = []
    for (let i = 0; i < 36; i++) {
      const drop = this.add
        .rectangle(
          Math.random() * GAME_WIDTH,
          Math.random() * GAME_HEIGHT,
          2,
          12,
          0xcce6f5,
          0.45
        )
        .setDepth(19)
        .setRotation(0.2)
        .setVisible(false)
      this.rainLines.push(drop)
    }
  }

  private setupInput() {
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.keys = {
      W: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      SPACE: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      E: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      ONE: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      TWO: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      THREE: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
    }

    this.keys.ONE.on('down', () => useGameStore.getState().setActiveTool('plant'))
    this.keys.TWO.on('down', () => useGameStore.getState().setActiveTool('water'))
    this.keys.THREE.on('down', () => useGameStore.getState().setActiveTool('harvest'))

    // Mobile Touch Controls Bridge
    window.__roastTouch = {
      dx: 0,
      dy: 0,
      interact: () => this.triggerPrimaryAction(),
    }

    // Hover highlight for mouse cursor over interactive tiles
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const store = useGameStore.getState()
      if (store.isAnyModalOpen()) {
        this.hoverRect.setVisible(false)
        return
      }
      const col = Math.floor(pointer.worldX / TILE_SIZE)
      const row = Math.floor(pointer.worldY / TILE_SIZE)

      if (Math.hypot(pointer.worldX / TILE_SIZE - 13.5, pointer.worldY / TILE_SIZE - 7.2) < 1.5) {
        store.setDaySummaryOpen(true)
        store.setStatusMessage('Kamu beristirahat di kasur Rumah Kakek.')
        return
      }
      const isFarm =
        col >= FARM_ORIGIN_COL &&
        col < FARM_ORIGIN_COL + FARM_SIZE &&
        row >= FARM_ORIGIN_ROW &&
        row < FARM_ORIGIN_ROW + FARM_SIZE
      const isRoaster = col === ROASTER_COL && row === ROASTER_ROW
      const isNpc = col === NPC_COL && row === NPC_ROW
      if (isFarm || isRoaster || isNpc) {
        this.hoverRect
          .setPosition(
            col * TILE_SIZE + TILE_SIZE / 2,
            row * TILE_SIZE + TILE_SIZE / 2
          )
          .setVisible(true)
      } else {
        this.hoverRect.setVisible(false)
      }
    })

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const store = useGameStore.getState()
      if (store.isAnyModalOpen()) return

      const col = Math.floor(pointer.worldX / TILE_SIZE)
      const row = Math.floor(pointer.worldY / TILE_SIZE)

      // Clicked Roaster
      if (col === ROASTER_COL && row === ROASTER_ROW) {
        store.setRoasterOpen(true)
        return
      }

      // Clicked NPC
      if (col === NPC_COL && row === NPC_ROW) {
        this.tryServeActiveNpc()
        return
      }

      // Clicked Roastery / Seed Shop
      if (
        col >= ROASTERY_COL &&
        col < ROASTERY_COL + ROASTERY_WIDTH_TILES &&
        row >= ROASTERY_ROW &&
        row < ROASTERY_ROW + ROASTERY_HEIGHT_TILES + 1
      ) {
        store.setShopOpen(true)
        return
      }

      const plot = this.plots.find((p) => p.col === col && p.row === row)
      if (plot) {
        this.interactWithPlot(plot)
      }
    })
  }

  update(_time: number, delta: number) {
    const dt = Math.min(delta, 50)
    const store = useGameStore.getState()
    if (store.coffeeSipRequest && store.coffeeSipRequest.id !== this.lastSipId) { this.lastSipId = store.coffeeSipRequest.id; this.playCoffeeSip(store.coffeeSipRequest.roast) }

    this.syncNpcVisuals()
    this.updateWeather(dt)
    this.updateTimeOfDayLighting(store.timeMinutes)

    if (store.isAnyModalOpen()) {
      this.promptText.setVisible(false)
      return
    }

    this.handleMovement(dt)
    this.updateCropGrowth(dt)
    this.updateVirtualClock(dt)
    this.updateRoasterSmoke(dt)
    this.updateFestivalParticles(dt)
    this.updateBuffAura(store.activeBuff)

    if (this.interactCooldown > 0) this.interactCooldown -= dt

    const zone = this.detectNearZone()
    store.setNearZone(zone)
    this.updateContextPrompt(zone)

    if (
      (Phaser.Input.Keyboard.JustDown(this.keys.SPACE) ||
        Phaser.Input.Keyboard.JustDown(this.keys.E)) &&
      this.interactCooldown <= 0
    ) {
      this.interactCooldown = 180
      this.triggerPrimaryAction()
    }
  }

  private triggerPrimaryAction() {
    const store = useGameStore.getState()
    if (store.isAnyModalOpen()) return
    const zone = this.detectNearZone()
    if (zone === 'roaster') {
      store.setRoasterOpen(true)
    } else if (zone === 'npc') {
      this.tryServeActiveNpc()
    } else if (zone === 'shop') {
      store.setShopOpen(true)
    } else if (zone === 'house') {
      store.setDaySummaryOpen(true)
      store.setStatusMessage('Kamu beristirahat di kasur Rumah Kakek.')
    } else {
      const target = this.getFrontTile()
      const plot = this.plots.find(
        (p) => p.col === target.col && p.row === target.row
      )
      if (plot) {
        this.interactWithPlot(plot)
      } else {
        store.setStatusMessage('Arahkan ke petak kebun, Roaster, Pelanggan, atau Kedai.')
      }
    }
  }

  private updateBuffAura(
    buff: { type: 'speed' | 'focus' | 'night_owl'; expiresAt: number } | null
  ) {
    const active = Boolean(buff && buff.expiresAt > Date.now())
    this.buffAura.setVisible(active)
    if (active && buff) {
      this.buffAura.setPosition(this.player.x, this.player.y + 8)
      const color =
        buff.type === 'speed'
          ? 0x79d2a6
          : buff.type === 'focus'
            ? 0xffe066
            : 0x8aa8e8
      this.buffAura.setFillStyle(color, 0.22)
      this.buffAura.setStrokeStyle(2, color, 0.7)
    }
  }

  private updateFestivalParticles(dt: number) {
    if (!isFestivalDay(useGameStore.getState().day)) return
    this.festivalTimer += dt
    if (this.festivalTimer < 550) return
    this.festivalTimer = 0
    const colors = [0xffe066, 0xf27b78, 0xf6eee0, 0xd9ad73]
    const px = Math.random() * GAME_WIDTH
    const petal = this.add
      .rectangle(px, -8, 5, 5, colors[Math.floor(Math.random() * colors.length)], 0.8)
      .setDepth(16)
      .setRotation(Math.random())
    this.tweens.add({
      targets: petal,
      y: GAME_HEIGHT + 12,
      x: px + (Math.random() * 60 - 30),
      rotation: petal.rotation + 3,
      duration: 4200,
      onComplete: () => petal.destroy(),
    })
  }

  private syncNpcVisuals() {
    const store = useGameStore.getState()
    const npc = store.npcs.find((n) => n.id === store.activeNpcId)
    if (!npc) return

    this.npcSprite.setTexture(`npc_${npc.id}`)
    if (npc.servedToday) {
      this.npcBubble.setText(`${npc.name}\n✓ Terima kasih!`)
    } else {
      this.npcBubble.setText(`${npc.name}\nPesan: ${ROAST_LABELS[npc.order]}`)
    }
  }

  private updateWeather(dt: number) {
    const weather = useGameStore.getState().weather
    const isRainy = weather === 'rainy'

    if (weather !== this.lastWeather) {
      this.lastWeather = weather
      if (isRainy) {
        // Rainy day auto-waters all currently planted plots
        for (const plot of this.plots) {
          if (plot.planted && !plot.watered) {
            plot.watered = true
            plot.soilSprite.setTexture('soil_wet')
          }
        }
      }
    }

    this.weatherOverlay.setVisible(isRainy)
    sound.setRainAmbience(isRainy)
    for (const drop of this.rainLines) {
      drop.setVisible(isRainy)
      if (isRainy) {
        drop.x -= dt * 0.08
        drop.y += dt * 0.42
        if (drop.y > GAME_HEIGHT + 12) {
          drop.y = -12
          drop.x = Math.random() * (GAME_WIDTH + 60)
        }
      }
    }
  }

  private updateTimeOfDayLighting(timeMinutes: number) {
    // 0 (06:00) -> 720 (18:00)
    if (timeMinutes < 180) {
      // Morning: soft warm golden mist
      this.lightOverlay.setFillStyle(0xffd9a0, 0.09)
    } else if (timeMinutes < 420) {
      // Midday: clear bright sunlight
      this.lightOverlay.setFillStyle(0xffffff, 0.0)
    } else if (timeMinutes < 600) {
      // Golden hour / sunset: cozy amber orange
      this.lightOverlay.setFillStyle(0xf29f58, 0.14)
    } else {
      // Evening: calm twilight blue
      this.lightOverlay.setFillStyle(0x2d3561, 0.24)
    }
  }

  private detectNearZone(): 'none' | 'shop' | 'roaster' | 'npc' | 'house' {
    const col = this.player.x / TILE_SIZE
    const row = this.player.y / TILE_SIZE
    if (Math.hypot(col - 13.5, row - 7.2) < 1.25) return 'house'

    if (Math.hypot(col - (ROASTER_COL + 0.5), row - (ROASTER_ROW + 0.5)) < 1.35) {
      return 'roaster'
    }
    if (Math.hypot(col - (NPC_COL + 0.5), row - (NPC_ROW + 0.5)) < 1.35) {
      return 'npc'
    }
    if (
      col >= ROASTERY_COL &&
      col <= ROASTERY_COL + ROASTERY_WIDTH_TILES &&
      row >= ROASTERY_ROW + ROASTERY_HEIGHT_TILES - 0.2 &&
      row <= ROASTERY_ROW + ROASTERY_HEIGHT_TILES + 1.15
    ) {
      return 'shop'
    }
    return 'none'
  }

  private updateContextPrompt(zone: 'none' | 'shop' | 'roaster' | 'npc' | 'house') {
    this.shopLabel.setAlpha(zone === 'shop' ? 1 : 0.52)
    this.roasterLabel.setAlpha(zone === 'roaster' ? 1 : 0.52)

    if (zone === 'house') {
      this.promptText.setText('[E] Masuk Rumah / Tidur').setPosition(this.player.x, this.player.y - 34).setVisible(true)
    } else if (zone === 'roaster') {
      this.promptText
        .setText('[E] Buka Roaster')
        .setPosition(ROASTER_COL * TILE_SIZE + 24, ROASTER_ROW * TILE_SIZE - 16)
        .setVisible(true)
    } else if (zone === 'npc') {
      this.promptText
        .setText('[E] Layani Pesanan')
        .setPosition(NPC_COL * TILE_SIZE + 24, NPC_ROW * TILE_SIZE - 54)
        .setVisible(true)
    } else if (zone === 'shop') {
      this.promptText
        .setText('[E] Toko Bibit & Jual')
        .setPosition(
          ROASTERY_COL * TILE_SIZE + (ROASTERY_WIDTH_TILES * TILE_SIZE) / 2,
          ROASTERY_ROW * TILE_SIZE + 14
        )
        .setVisible(true)
    } else {
      this.promptText.setVisible(false)
    }
  }

  private handleMovement(dt: number) {
    let dx = 0
    let dy = 0

    if (this.keys.A.isDown || this.cursors.left.isDown) dx -= 1
    if (this.keys.D.isDown || this.cursors.right.isDown) dx += 1
    if (this.keys.W.isDown || this.cursors.up.isDown) dy -= 1
    if (this.keys.S.isDown || this.cursors.down.isDown) dy += 1
    if (dx === 0 && dy === 0 && window.__roastTouch) {
      dx = window.__roastTouch.dx
      dy = window.__roastTouch.dy
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy)
      dx /= len
      dy /= len
      const store = useGameStore.getState()
      const speedBoost =
        store.activeBuff?.type === 'speed' && store.activeBuff.expiresAt > Date.now()
      const speed = speedBoost ? 250 : 175
      const nextX = Phaser.Math.Clamp(
        this.player.x + dx * speed * (dt / 1000),
        TILE_SIZE * 1.3,
        (MAP_COLS - 1.3) * TILE_SIZE
      )
      const nextY = Phaser.Math.Clamp(
        this.player.y + dy * speed * (dt / 1000),
        TILE_SIZE * 2.2,
        (MAP_ROWS - 0.8) * TILE_SIZE
      )
      this.player.setPosition(nextX, nextY)
      this.playerShadow.setPosition(nextX, nextY + 18)

      // Clean horizontal facing flip
      if (dx < -0.1) this.player.setFlipX(true)
      else if (dx > 0.1) this.player.setFlipX(false)

      // Procedural walk cycle frames
      this.walkTimer += dt * (speedBoost ? 1.4 : 1)
      if (this.walkTimer >= 160) {
        this.walkTimer = 0
        this.walkFrame = this.walkFrame === 0 ? 1 : 0
        this.player.setTexture(this.walkFrame === 0 ? 'player_walk_1' : 'player_walk_2')
      }

      // Subtle footstep dust particles
      this.dustTimer += dt
      if (this.dustTimer >= (speedBoost ? 110 : 210)) {
        this.dustTimer = 0
        const dust = this.add
          .circle(this.player.x + (Math.random() * 8 - 4), this.player.y + 18, 3, 0xe8d8bc, 0.65)
          .setDepth(3)
        this.tweens.add({
          targets: dust,
          scale: 2,
          alpha: 0,
          duration: 380,
          onComplete: () => dust.destroy(),
        })
      }

      if (Math.abs(dx) >= Math.abs(dy)) {
        this.facing = { x: Math.sign(dx), y: 0 }
      } else {
        this.facing = { x: 0, y: Math.sign(dy) }
      }
    } else {
      // Transition back to idle frame
      this.player.setTexture('player')
      this.walkTimer = 160
    }

    const front = this.getFrontTile()
    this.highlightRect.setPosition(
      front.col * TILE_SIZE + TILE_SIZE / 2,
      front.row * TILE_SIZE + TILE_SIZE / 2
    )
  }

  private getFrontTile() {
    const col = Math.floor(this.player.x / TILE_SIZE) + this.facing.x
    const row = Math.floor(this.player.y / TILE_SIZE) + this.facing.y
    return {
      col: Phaser.Math.Clamp(col, 0, MAP_COLS - 1),
      row: Phaser.Math.Clamp(row, 0, MAP_ROWS - 1),
    }
  }

  private interactWithPlot(plot: PlotState) {
    const store = useGameStore.getState()
    const tool = store.activeTool

    if (tool === 'plant') {
      if (plot.planted) {
        store.setStatusMessage('Petak ini sudah ditanami kopi.')
        return
      }
      const seed = store.activeSeed
      if (!store.consumeSeed(seed)) {
        store.setStatusMessage(
          `Bibit ${SEED_LABELS[seed]} habis! Beli di Kedai.`
        )
        return
      }
      plot.planted = true
      plot.seedType = seed
      plot.watered = store.weather === 'rainy'
      plot.stage = 0
      plot.growthMs = 0
      plot.soilSprite.setTexture(plot.watered ? 'soil_wet' : 'soil_dry')
      plot.cropSprite.setTexture('crop_0').setVisible(true).setScale(0.1)
      this.tweens.add({
        targets: plot.cropSprite,
        scale: 1,
        duration: 280,
        ease: 'Back.easeOut',
      })
      this.playPlayerActionSquash()
      sound.playPlant()
      this.spawnFloatingText(plot.soilSprite.x, plot.soilSprite.y - 16, 'Tanam!')
      store.setStatusMessage(
        plot.watered
          ? `${SEED_LABELS[seed]} ditanam! Hujan otomatis menyiramnya.`
          : `${SEED_LABELS[seed]} ditanam! Siram dengan [2].`
      )
      return
    }

    if (tool === 'water') {
      if (!plot.planted) {
        store.setStatusMessage('Tanam bibit dulu dengan [1] sebelum menyiram.')
        return
      }
      if (plot.watered) {
        store.setStatusMessage('Tanah ini sudah basah dan lembap.')
        return
      }
      plot.watered = true
      plot.soilSprite.setTexture('soil_wet')
      this.spawnWaterSplash(plot.soilSprite.x, plot.soilSprite.y)
      if (store.upgrades.wideWater > 0) {
        for (const other of this.plots) {
          if (
            other.planted &&
            !other.watered &&
            Math.abs(other.col - plot.col) <= 1 &&
            Math.abs(other.row - plot.row) <= 1
          ) {
            other.watered = true
            other.soilSprite.setTexture('soil_wet')
            this.spawnWaterSplash(other.soilSprite.x, other.soilSprite.y)
          }
        }
      }
      this.playPlayerActionSquash()
      sound.playWater()
      this.spawnFloatingText(
        plot.soilSprite.x,
        plot.soilSprite.y - 16,
        store.upgrades.wideWater > 0 ? 'Siram Area!' : 'Disiram!'
      )
      store.setStatusMessage('Disiram! Kopi akan tumbuh dalam ~12 detik.')
      return
    }

    if (tool === 'harvest') {
      if (!plot.planted) {
        store.setStatusMessage('Petak kosong. Tanam dulu dengan [1].')
        return
      }
      if (plot.stage < 3) {
        store.setStatusMessage('Buah kopi belum matang, tunggu sebentar.')
        return
      }
      const yieldCount = SEED_YIELDS[plot.seedType] ?? 1
      plot.planted = false
      plot.watered = false
      plot.stage = 0
      plot.growthMs = 0
      plot.soilSprite.setTexture('soil_dry')
      plot.cropSprite.setVisible(false)
      store.addCherries(yieldCount, plot.seedType)
      this.playPlayerActionSquash()
      this.spawnHarvestCherryArc(plot.soilSprite.x, plot.soilSprite.y - 8)
      sound.playHarvest()
      this.spawnFloatingText(
        plot.soilSprite.x,
        plot.soilSprite.y - 18,
        `+${yieldCount} Cherry!`
      )
      store.setStatusMessage(
        `Panen +${yieldCount} Coffee Cherry! Sangrai di Roaster atau jual di Kedai.`
      )
    }
  }

  private tryServeActiveNpc() {
    const store = useGameStore.getState()
    const res = store.serveNpc(store.activeNpcId)
    if (res.ok && res.earned) {
      sound.playSell()
      this.spawnFloatingText(
        NPC_COL * TILE_SIZE + 24,
        NPC_ROW * TILE_SIZE - 16,
        `+${res.earned} Coins  +1 ❤️`,
        '#ffe066'
      )
    } else if (res.reason) {
      store.setStatusMessage(res.reason)
    }
  }

  private updateCropGrowth(dt: number) {
    const hasCompost = useGameStore.getState().upgrades.compost > 0
    const stageDuration = hasCompost
      ? GROWTH_STAGE_DURATION_MS * 0.65
      : GROWTH_STAGE_DURATION_MS
    for (const plot of this.plots) {
      if (!plot.planted || !plot.watered || plot.stage >= 3) continue
      plot.growthMs += dt
      const newStage = Math.min(3, Math.floor(plot.growthMs / stageDuration))
      if (newStage !== plot.stage) {
        plot.stage = newStage
        const textureKey =
          newStage === 3 && plot.seedType === 'robusta'
            ? 'crop_robusta_3'
            : `crop_${newStage}`
        plot.cropSprite.setTexture(textureKey)
        if (newStage === 3) {
          this.spawnFloatingText(
            plot.soilSprite.x,
            plot.soilSprite.y - 18,
            'Siap Panen!',
            '#f27b78'
          )
        }
      }
    }
  }

  private updateVirtualClock(dt: number) {
    this.timeAccumulator += dt
    if (this.timeAccumulator >= 1000) {
      this.timeAccumulator -= 1000
      useGameStore.getState().advanceTime(10)
    }
  }

  private updateRoasterSmoke(dt: number) {
    this.smokeTimer += dt
    if (this.smokeTimer < 900) return
    this.smokeTimer = 0
    const sx = ROASTER_COL * TILE_SIZE + 33
    const sy = ROASTER_ROW * TILE_SIZE + 4
    const puff = this.add
      .circle(sx, sy, 3.5, 0xf6eee0, 0.55)
      .setDepth(11)
    this.tweens.add({
      targets: puff,
      y: sy - 22,
      x: sx + (Math.random() * 8 - 4),
      scale: 2.1,
      alpha: 0,
      duration: 1400,
      ease: 'Sine.easeOut',
      onComplete: () => puff.destroy(),
    })
  }

  private playPlayerActionSquash() {
    this.tweens.add({
      targets: this.player,
      scaleX: 1.15,
      scaleY: 0.85,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
    })
  }

  private spawnWaterSplash(x: number, y: number) {
    for (let i = 0; i < 4; i++) {
      const drop = this.add
        .circle(x + (Math.random() * 14 - 7), y + 4, 2.5, 0x8fd3f4, 0.9)
        .setDepth(14)
      this.tweens.add({
        targets: drop,
        x: drop.x + (Math.random() * 24 - 12),
        y: drop.y - 12 - Math.random() * 8,
        alpha: 0,
        duration: 380,
        ease: 'Quad.easeOut',
        onComplete: () => drop.destroy(),
      })
    }
  }

  private spawnHarvestCherryArc(x: number, y: number) {
    const icon = this.add.image(x, y, 'cherry_icon').setDepth(21)
    this.tweens.add({
      targets: icon,
      y: y - 34,
      scale: 1.25,
      alpha: 0,
      duration: 680,
      ease: 'Back.easeOut',
      onComplete: () => icon.destroy(),
    })
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color = '#f6eee0'
  ) {
    const label = this.add
      .text(x, y, text, {
        fontSize: '13px',
        fontFamily: 'ui-rounded, system-ui, sans-serif',
        fontStyle: 'bold',
        color,
        stroke: '#3a271d',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(22)

    this.tweens.add({
      targets: label,
      y: y - 28,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    })
  }

  private playCoffeeSip(roast: 'light' | 'medium' | 'dark') {
    const cup = this.add.image(this.player.x + (this.player.flipX ? -18 : 18), this.player.y + 8, 'coffee_cup_icon').setDepth(23)
    this.tweens.add({ targets: this.player, scaleX: 1.16, scaleY: .86, angle: -4, duration: 120, yoyo: true, repeat: 1 })
    this.tweens.add({ targets: cup, y: this.player.y - 18, alpha: 0, angle: -12, duration: 850, onComplete: () => cup.destroy() })
    for (let i = 0; i < 3; i++) { const steam = this.add.circle(this.player.x + (i - 1) * 5, this.player.y - 3, 2, 0xf6eee0, .65).setDepth(22); this.tweens.add({ targets: steam, y: steam.y - 25, alpha: 0, duration: 700 + i * 120, onComplete: () => steam.destroy() }) }
    this.spawnFloatingText(this.player.x, this.player.y - 32, roast === 'light' ? 'Sruput~ Speed Boost!' : roast === 'medium' ? 'Focus Surge!' : 'Night Owl!', '#ffe8a8')
  }
}
