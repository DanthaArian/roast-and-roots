export const TILE_SIZE = 48
export const MAP_COLS = 16
export const MAP_ROWS = 11
export const GAME_WIDTH = MAP_COLS * TILE_SIZE // 768
export const GAME_HEIGHT = MAP_ROWS * TILE_SIZE // 528

// 6x6 farm plot area centered below the Roastery path
export const FARM_ORIGIN_COL = 5
export const FARM_ORIGIN_ROW = 4
export const FARM_SIZE = 6

// Roastery / Kedai building area (top edge)
export const ROASTERY_COL = 6
export const ROASTERY_ROW = 0
export const ROASTERY_WIDTH_TILES = 4
export const ROASTERY_HEIGHT_TILES = 2

// Roaster station (just to the right of the Kedai)
export const ROASTER_COL = 10
export const ROASTER_ROW = 2

// Active NPC customer spot (just to the left of the Kedai door)
export const NPC_COL = 5
export const NPC_ROW = 2

// Growth timing (fast for MVP testing: ~12 seconds total to mature)
export const GROWTH_STAGE_DURATION_MS = 4000

// Cozy Coffee Farm Color Palette (Coffee Brown, Sage Green, Cream)
export const PALETTE = {
  grassLight: 0x9ab08a,
  grassDark: 0x8aa27a,
  grassBlade: 0x768e67,
  pathBase: 0xdcc7a1,
  pathEdge: 0xc4ab82,
  pathStone: 0xe8d8bc,
  soilDry: 0x8c6244,
  soilDryFurrow: 0x6f4a31,
  soilWet: 0x523422,
  soilWetFurrow: 0x3b2315,
  woodDark: 0x4b3224,
  woodMid: 0x754f38,
  woodLight: 0xa67c5b,
  cream: 0xf4ead5,
  cherryRed: 0xc83e3b,
  cherryHighlight: 0xf27b78,
  leafDark: 0x3a6b41,
  leafMid: 0x558c55,
  leafLight: 0x79b06d,
}
