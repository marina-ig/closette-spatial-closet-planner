export type GarmentSource = "live" | "demo"

export type AssistantState =
  | "privacy"
  | "idle"
  | "preview"
  | "listening"
  | "countdown"
  | "capturing"
  | "processing"
  | "review"
  | "success"
  | "error"

export type Weekday = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"
export type OutfitSlot = "main" | "bottom" | "outerwear" | "shoes" | "accessory"
export type SpatialArea = "wardrobe" | "outfit" | "planner"

export interface GarmentMetadata {
  id: string
  displayName: string
  category: string
  primaryColor: string
  secondaryColor: string
  pattern: string
  seasonTags: string[]
  styleTags: string[]
  confidence: number
  source: GarmentSource
  thumbnailBase64?: string
  demoThumbnailKey?: string
  zoneId?: string
  createdAt: number
}

export interface ClosetZone {
  id: string
  label: string
  position: {x: number; y: number; z: number}
  normal: {x: number; y: number; z: number}
  isDemo?: boolean
}

export interface SavedOutfit {
  id: string
  name: string
  garmentIds: string[]
  occasion?: string
  seasonTags?: string[]
  weatherTags?: string[]
  plannedDay?: Weekday
  createdAt: number
}

export type WeeklyPlan = Record<Weekday, string | null>

export interface ClosetteData {
  version: number
  garments: GarmentMetadata[]
  zones: ClosetZone[]
  outfits: SavedOutfit[]
  weeklyPlan: WeeklyPlan
}

export type VoiceIntent =
  | {kind: "add"}
  | {kind: "save"}
  | {kind: "cancel"}
  | {kind: "createZone"; label: string}
  | {kind: "assignZone"; label: string}
  | {kind: "changeCategory"; category: string}
  | {kind: "changeColor"; color: string}
  | {kind: "addSeason"; season: string}
  | {kind: "search"; query: string}
  | {kind: "zoneContents"; label: string}
  | {kind: "openWardrobe"}
  | {kind: "filterWardrobe"; query: string}
  | {kind: "selectGarment"; query: string}
  | {kind: "sendToOutfit"}
  | {kind: "openOutfit"}
  | {kind: "newOutfit"}
  | {kind: "openSavedOutfits"}
  | {kind: "openSavedOutfit"; name: string}
  | {kind: "deleteOutfit"; name: string}
  | {kind: "addToOutfit"; query: string; layer: boolean}
  | {kind: "removeFromOutfit"; query: string}
  | {kind: "clearOutfit"}
  | {kind: "saveOutfit"; name: string}
  | {kind: "suggestOutfit"; query: string}
  | {kind: "openPlanner"}
  | {kind: "planCurrent"; day: Weekday}
  | {kind: "planNamed"; name: string; day: Weekday}
  | {kind: "showPlanned"; day: Weekday}
  | {kind: "openPlanned"; day: Weekday}
  | {kind: "movePlanned"; from: Weekday; to: Weekday}
  | {kind: "clearPlanned"; day: Weekday}
  | {kind: "guidedDemo"}
  | {kind: "resetDemo"}
  | {kind: "help"}
  | {kind: "unknown"; transcript: string}

export interface RecognitionResult {
  metadata: Omit<GarmentMetadata, "id" | "createdAt" | "source">
  thumbnail: Texture | null
  source: GarmentSource
}

export interface UIStatus {
  state: AssistantState
  title: string
  detail: string
  transcript?: string
}
