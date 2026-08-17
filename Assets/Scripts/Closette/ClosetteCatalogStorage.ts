import {DEMO_GARMENTS, DEMO_ZONES} from "./ClosetteDemoData"
import {ClosetteData, ClosetZone, GarmentMetadata, SavedOutfit, Weekday, WeeklyPlan} from "./ClosetteTypes"

const STORE_KEY = "closette.catalog.v1"
const CURRENT_VERSION = 1
const WEEKDAYS: Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

export class ClosetteCatalogStorage {
  private data: ClosetteData

  constructor() {
    this.data = this.load()
    global.persistentStorageSystem.store.onStoreFull = () => {
      print("[Closette][Storage] Persistent store is full; the newest thumbnail may not persist.")
    }
  }

  get garments(): GarmentMetadata[] {
    return this.data.garments.slice()
  }

  get zones(): ClosetZone[] {
    return this.data.zones.slice()
  }

  get outfits(): SavedOutfit[] {
    return this.data.outfits.map((outfit) => ({...outfit, garmentIds: outfit.garmentIds.slice()}))
  }

  get weeklyPlan(): WeeklyPlan {
    return {...this.data.weeklyPlan}
  }

  saveGarment(garment: GarmentMetadata): void {
    const existing = this.data.garments.findIndex((item) => item.id === garment.id)
    if (existing >= 0) {
      this.data.garments[existing] = garment
    } else {
      this.data.garments.push(garment)
    }
    this.persist()
  }

  saveZone(zone: ClosetZone): void {
    const existing = this.data.zones.findIndex((item) => item.id === zone.id)
    if (existing >= 0) {
      this.data.zones[existing] = zone
    } else {
      this.data.zones.push(zone)
    }
    this.persist()
  }

  findZone(label: string): ClosetZone | undefined {
    const needle = this.normalize(label)
    return this.data.zones.find((zone) => {
      const candidate = this.normalize(zone.label)
      return candidate === needle || candidate.includes(needle) || needle.includes(candidate)
    })
  }

  findGarments(query: string): GarmentMetadata[] {
    const terms = this.normalize(query)
      .split(" ")
      .filter((term) => term.length > 1 && !["my", "the", "is", "are", "show", "where", "find", "stored"].includes(term))
    return this.data.garments.filter((garment) => {
      const zone = garment.zoneId ? this.data.zones.find((item) => item.id === garment.zoneId) : undefined
      const haystack = this.normalize(
        [
          garment.displayName,
          garment.category,
          garment.primaryColor,
          garment.secondaryColor,
          garment.pattern,
          garment.seasonTags.join(" "),
          garment.styleTags.join(" "),
          zone?.label ?? ""
        ].join(" ")
      )
      return terms.length > 0 && terms.every((term) => {
        if (term === "top" || term === "tops") {
          return ["top", "cardigan", "blouse", "shirt", "sweater", "tee", "vest"].some((category) => haystack.includes(category))
        }
        return haystack.includes(term)
      })
    })
  }

  itemsInZone(label: string): GarmentMetadata[] {
    const zone = this.findZone(label)
    return zone ? this.data.garments.filter((garment) => garment.zoneId === zone.id) : []
  }

  garmentsByIds(ids: string[]): GarmentMetadata[] {
    return ids
      .map((id) => this.data.garments.find((garment) => garment.id === id))
      .filter((garment): garment is GarmentMetadata => !!garment)
  }

  saveOutfit(outfit: SavedOutfit): void {
    const saved = {...outfit, garmentIds: outfit.garmentIds.slice()}
    const existing = this.data.outfits.findIndex((item) => item.id === outfit.id)
    if (existing >= 0) {
      this.data.outfits[existing] = saved
    } else {
      this.data.outfits.push(saved)
    }
    this.persist()
  }

  findOutfit(query: string): SavedOutfit | undefined {
    const needle = this.normalize(query)
    return this.data.outfits.find((outfit) => {
      const candidate = this.normalize(outfit.name)
      return outfit.id === query || candidate === needle || candidate.includes(needle) || needle.includes(candidate)
    })
  }

  outfitById(id: string): SavedOutfit | undefined {
    return this.data.outfits.find((outfit) => outfit.id === id)
  }

  deleteOutfit(id: string): boolean {
    const before = this.data.outfits.length
    this.data.outfits = this.data.outfits.filter((outfit) => outfit.id !== id)
    if (this.data.outfits.length === before) return false
    WEEKDAYS.forEach((day) => {
      if (this.data.weeklyPlan[day] === id) this.data.weeklyPlan[day] = null
    })
    this.persist()
    return true
  }

  assignOutfitToDay(outfitId: string, day: Weekday): boolean {
    if (!this.outfitById(outfitId)) return false
    this.data.weeklyPlan[day] = outfitId
    this.persist()
    return true
  }

  outfitForDay(day: Weekday): SavedOutfit | undefined {
    const id = this.data.weeklyPlan[day]
    return id ? this.outfitById(id) : undefined
  }

  movePlannedOutfit(from: Weekday, to: Weekday): boolean {
    const id = this.data.weeklyPlan[from]
    if (!id) return false
    if (from === to) return true
    this.data.weeklyPlan[to] = id
    this.data.weeklyPlan[from] = null
    this.persist()
    return true
  }

  clearPlannedDay(day: Weekday): void {
    this.data.weeklyPlan[day] = null
    this.persist()
  }

  resetOutfitsAndPlanner(): void {
    this.data.outfits = []
    this.data.weeklyPlan = this.emptyWeeklyPlan()
    this.persist()
  }

  private load(): ClosetteData {
    const store = global.persistentStorageSystem.store
    if (store.has(STORE_KEY)) {
      try {
        const parsed = JSON.parse(store.getString(STORE_KEY)) as Partial<ClosetteData>
        if (parsed.version === CURRENT_VERSION && Array.isArray(parsed.garments) && Array.isArray(parsed.zones)) {
          const hasWeeklyPlan =
            !!parsed.weeklyPlan && typeof parsed.weeklyPlan === "object" && !Array.isArray(parsed.weeklyPlan)
          const storedGarments = parsed.garments as GarmentMetadata[]
          const storedIds = storedGarments.map((garment) => garment.id)
          const missingDemoGarments = DEMO_GARMENTS.filter((garment) => !storedIds.includes(garment.id))
          const planWasIncomplete = !hasWeeklyPlan || WEEKDAYS.some((day) => !(day in (parsed.weeklyPlan ?? {})))
          const needsMigration = !Array.isArray(parsed.outfits) || planWasIncomplete || missingDemoGarments.length > 0
          const migrated: ClosetteData = {
            version: CURRENT_VERSION,
            garments: storedGarments.concat(missingDemoGarments.map((item) => ({...item}))),
            zones: parsed.zones as ClosetZone[],
            outfits: Array.isArray(parsed.outfits) ? parsed.outfits as SavedOutfit[] : [],
            weeklyPlan: this.normalizeWeeklyPlan(hasWeeklyPlan ? parsed.weeklyPlan as Partial<WeeklyPlan> : undefined)
          }
          if (needsMigration) {
            store.putString(STORE_KEY, JSON.stringify(migrated))
            print(`[Closette][Storage] Migrated saved catalog with outfit/planner defaults and ${missingDemoGarments.length} imported garments.`)
          }
          print(`[Closette][Storage] Loaded ${migrated.garments.length} garments and ${migrated.zones.length} zones.`)
          return migrated
        }
      } catch (error) {
        print(`[Closette][Storage] Stored catalog was invalid: ${error}`)
      }
    }
    const seeded: ClosetteData = {
      version: CURRENT_VERSION,
      garments: DEMO_GARMENTS.map((item) => ({...item})),
      zones: DEMO_ZONES.map((item) => ({...item})),
      outfits: [],
      weeklyPlan: this.emptyWeeklyPlan()
    }
    store.putString(STORE_KEY, JSON.stringify(seeded))
    print(`[Closette][Storage] Seeded ${seeded.garments.length} judge-safe demo garments.`)
    return seeded
  }

  private persist(): void {
    global.persistentStorageSystem.store.putString(STORE_KEY, JSON.stringify(this.data))
  }

  private normalize(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim()
  }

  private emptyWeeklyPlan(): WeeklyPlan {
    return {
      monday: null,
      tuesday: null,
      wednesday: null,
      thursday: null,
      friday: null,
      saturday: null,
      sunday: null
    }
  }

  private normalizeWeeklyPlan(value?: Partial<WeeklyPlan>): WeeklyPlan {
    const plan = this.emptyWeeklyPlan()
    WEEKDAYS.forEach((day) => {
      const outfitId = value?.[day]
      plan[day] = typeof outfitId === "string" ? outfitId : null
    })
    return plan
  }
}
