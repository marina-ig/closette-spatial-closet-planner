import {ClosetteAssistantUI} from "./ClosetteAssistantUI"
import {ClosetteAudioController} from "./ClosetteAudioController"
import {ClosetteCameraService} from "./ClosetteCameraService"
import {ClosetteCatalogStorage} from "./ClosetteCatalogStorage"
import {ClosetteCatalogUI} from "./ClosetteCatalogUI"
import {ClosetteCommandRouter} from "./ClosetteCommandRouter"
import {ClosetteRecognitionService} from "./ClosetteRecognitionService"
import {ClosetZone, GarmentMetadata, RecognitionResult, SavedOutfit, UIStatus, VoiceIntent, Weekday} from "./ClosetteTypes"
import {ClosetteVoiceController} from "./ClosetteVoiceController"
import {ClosetteZoneController} from "./ClosetteZoneController"

@component
export class ClosetteMain extends BaseScriptComponent {
  @input assistantUI!: ClosetteAssistantUI
  @input catalogUI!: ClosetteCatalogUI
  @input cameraObject!: SceneObject
  @input zoneHighlight!: SceneObject
  @input countdownTick!: AudioTrackAsset
  @input captureSound!: AudioTrackAsset
  @input successSound!: AudioTrackAsset
  @input errorSound!: AudioTrackAsset
  @input enableLiveRecognition: boolean = true

  private storage!: ClosetteCatalogStorage
  private commandRouter = new ClosetteCommandRouter()
  private camera = new ClosetteCameraService()
  private recognizer = new ClosetteRecognitionService()
  private voice!: ClosetteVoiceController
  private audio!: ClosetteAudioController
  private zones!: ClosetteZoneController
  private currentGarment: GarmentMetadata | null = null
  private currentTexture: Texture | null = null
  private currentOutfitGarmentIds: string[] = []
  private currentSavedOutfitId: string | null = null
  private busy = false

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("UpdateEvent").bind((eventData: UpdateEvent) => this.zones?.update(eventData.getDeltaTime()))
    this.createEvent("OnDestroyEvent").bind(() => {
      this.voice?.stop()
      this.zones?.stop()
    })
  }

  private onStart(): void {
    this.storage = new ClosetteCatalogStorage()
    this.audio = new ClosetteAudioController(
      this.sceneObject,
      this.countdownTick,
      this.captureSound,
      this.successSound,
      this.errorSound
    )
    this.zones = new ClosetteZoneController(this.cameraObject.getTransform(), this.zoneHighlight)
    this.voice = new ClosetteVoiceController(
      (text, isFinal) => this.onTranscript(text, isFinal),
      (message) => this.fail(message)
    )
    this.assistantUI.onDemoAdd = () => this.startAdd(false)
    this.assistantUI.onDemoSearch = () => this.search("winter")
    this.catalogUI.onSave = () => this.saveCurrent()
    this.catalogUI.onCancel = () => this.cancelCurrent()
    this.catalogUI.hide()
    this.setStatus({
      state: "privacy",
      title: "Closette",
      detail:
        "Your mic transcribes short command sessions. Camera capture happens only after “Add an item” and a three-second countdown. Audio, unrelated frames, and transcripts are never stored."
    })
    this.delay(3).then(() => {
      if (global.deviceInfoSystem.isEditor()) {
        this.setListening("Preview demo is ready. Use the accessibility fallback or LEAF voice-command injection; on SPECS, ASR starts here.")
      } else {
        this.voice.start()
        this.setListening("Say “Add an item,” “Label this top shelf,” or ask where something is.")
      }
    })
    print(`[Closette] Ready with real services plus ${this.storage.garments.length} persistent demo garments.`)
  }

  private onTranscript(text: string, isFinal: boolean): void {
    this.setStatus({
      state: "listening",
      title: isFinal ? "Command heard" : "Listening…",
      detail: isFinal ? "Working hands-free." : "Finish your command when ready.",
      transcript: text
    })
    if (!isFinal) return
    const intent = this.commandRouter.parse(text)
    print(`[Closette][Voice] ${JSON.stringify(intent)}`)
    this.handleIntent(intent)
  }

  /** Deterministic command entry used by LEAF and Preview; physical SPECS uses ASR. */
  public debugInjectCommand(text: string): void {
    this.onTranscript(text, true)
  }

  /** Deterministic demo catalog entry used by LEAF and the optional accessibility fallback. */
  public debugCatalogDemo(): Promise<void> {
    return this.startAdd(false)
  }

  private handleIntent(intent: VoiceIntent): void {
    switch (intent.kind) {
      case "add":
        this.startAdd(this.enableLiveRecognition)
        return
      case "save":
        this.saveCurrent()
        return
      case "cancel":
        this.cancelCurrent()
        return
      case "createZone":
        this.createZone(intent.label)
        return
      case "assignZone":
        this.assignCurrentTo(intent.label)
        return
      case "changeCategory":
        this.correctCategory(intent.category)
        return
      case "changeColor":
        this.correctColor(intent.color)
        return
      case "addSeason":
        this.addSeason(intent.season)
        return
      case "search":
        this.search(intent.query)
        return
      case "zoneContents":
        this.searchZone(intent.label)
        return
      case "openWardrobe":
        this.openWardrobe()
        return
      case "filterWardrobe":
        this.openWardrobe(intent.query)
        return
      case "selectGarment":
        this.selectGarment(intent.query)
        return
      case "sendToOutfit":
        this.sendCurrentToOutfit()
        return
      case "openOutfit":
        this.openOutfit()
        return
      case "newOutfit":
        this.newOutfit()
        return
      case "openSavedOutfits":
        this.openSavedOutfits()
        return
      case "openSavedOutfit":
        this.openSavedOutfit(intent.name)
        return
      case "deleteOutfit":
        this.deleteOutfit(intent.name)
        return
      case "addToOutfit":
        this.addToOutfit(intent.query, intent.layer)
        return
      case "removeFromOutfit":
        this.removeFromOutfit(intent.query)
        return
      case "clearOutfit":
        this.clearOutfit()
        return
      case "saveOutfit":
        this.saveOutfit(intent.name)
        return
      case "suggestOutfit":
        this.suggestOutfit(intent.query)
        return
      case "openPlanner":
        this.openPlanner()
        return
      case "planCurrent":
        this.planCurrentOutfit(intent.day)
        return
      case "planNamed":
        this.planNamedOutfit(intent.name, intent.day)
        return
      case "showPlanned":
        this.showPlannedOutfit(intent.day, false)
        return
      case "openPlanned":
        this.showPlannedOutfit(intent.day, true)
        return
      case "movePlanned":
        this.movePlannedOutfit(intent.from, intent.to)
        return
      case "clearPlanned":
        this.clearPlannedDay(intent.day)
        return
      case "guidedDemo":
        this.openWardrobe()
        this.setListening("Wardrobe open. Try Add cream blouse to outfit, then Save outfit as Pearl Weekday.")
        return
      case "resetDemo":
        this.resetOutfitsAndPlanner()
        return
      case "help":
        this.setListening("Try Open wardrobe, Add cream blouse to outfit, Save outfit as Pearl Monday, Open saved outfits, or Plan Pearl Monday for Tuesday.")
        return
      default:
        this.setListening(
          "I didn’t match that command. Say “What can I say?” for examples.",
          intent.kind === "unknown" ? intent.transcript : undefined
        )
    }
  }

  private async startAdd(useLive: boolean): Promise<void> {
    if (this.busy) {
      this.setListening("I’m already working on a garment.")
      return
    }
    this.busy = true
    this.currentGarment = null
    this.currentTexture = null
    try {
      for (let count = 3; count >= 1; count--) {
        this.setStatus({state: "countdown", title: `${count}`, detail: "Hold the garment in the center of view."})
        this.audio.tick()
        await this.delay(1)
      }
      this.audio.capture()
      let result: RecognitionResult
      if (useLive) {
        this.setStatus({state: "capturing", title: "Capturing garment", detail: "One still frame only."})
        try {
          const texture = await this.camera.captureGarment()
          this.currentTexture = texture
          this.setStatus({state: "processing", title: "Reading the details", detail: "Analyzing color, category, pattern, and season tags."})
          const encoded = await this.camera.encodeForAI(texture)
          result = await this.recognizer.recognizeLive(texture, encoded)
        } catch (error) {
          print(`[Closette][Fallback] Live recognition unavailable: ${error}`)
          this.setStatus({state: "processing", title: "Demo recognizer", detail: "Live camera or AI is unavailable here; switching to the clearly labeled fallback."})
          result = this.recognizer.recognizeDemo()
        }
      } else {
        this.setStatus({state: "processing", title: "Demo recognizer", detail: "Using a reliable sample garment for Preview judging."})
        await this.delay(0.5)
        result = this.recognizer.recognizeDemo()
      }
      this.presentRecognition(result)
    } catch (error) {
      this.fail(`I couldn’t catalog that garment. ${error}`)
    } finally {
      this.busy = false
    }
  }

  private presentRecognition(result: RecognitionResult): void {
    this.currentTexture = result.thumbnail
    this.currentGarment = {
      ...result.metadata,
      id: `garment-${Math.round(getTime() * 1000)}`,
      createdAt: getTime(),
      source: result.source
    }
    this.catalogUI.showGarment(this.currentGarment, undefined, result.thumbnail)
    const confidence = this.currentGarment.confidence
    const detail = confidence < 0.72
      ? "Low confidence—please correct the category or color, then say “Save it.”"
      : "Say “Save it,” correct a detail, or assign a closet zone."
    this.setStatus({state: "review", title: this.currentGarment.displayName, detail})
    this.audio.speak(
      `I see ${this.currentGarment.primaryColor} ${this.currentGarment.displayName}, ${this.currentGarment.pattern}, for ${this.currentGarment.seasonTags.join(" and ")}. Say save it, or correct me.`
    )
  }

  private async saveCurrent(): Promise<void> {
    if (!this.currentGarment) {
      this.setListening("There isn’t a new garment to save. Say “Add an item” first.")
      return
    }
    try {
      if (this.currentTexture && this.currentGarment.source === "live" && !this.currentGarment.thumbnailBase64) {
        this.currentGarment.thumbnailBase64 = await this.camera.encodeForStorage(this.currentTexture)
      }
      this.storage.saveGarment(this.currentGarment)
      this.audio.success()
      const zone = this.zoneFor(this.currentGarment)
      const location = zone ? ` on the ${zone.label}` : " without a closet location yet"
      this.setStatus({state: "success", title: "Saved to Closette", detail: `${this.currentGarment.displayName} is saved${location}.`})
      this.audio.speak(`${this.currentGarment.displayName} is saved${location}.`)
    } catch (error) {
      this.fail(`The garment metadata could not be saved. ${error}`)
    }
  }

  private cancelCurrent(): void {
    this.currentGarment = null
    this.currentTexture = null
    this.catalogUI.hide()
    this.setListening("Canceled. No garment or camera frame was saved.")
  }

  private async createZone(label: string): Promise<void> {
    if (this.busy) return
    this.busy = true
    this.setStatus({state: "processing", title: "Looking for the closet surface", detail: `Creating “${label}” where you’re looking.`})
    try {
      const zone = await this.zones.createZone(label)
      this.storage.saveZone(zone)
      this.audio.success()
      this.setStatus({state: "success", title: "Closet zone labeled", detail: `“${zone.label}” is saved at that real-world surface.`})
      this.audio.speak(`${zone.label} is labeled.`)
    } catch (error) {
      this.fail(`I couldn’t place that closet marker. ${error}`)
    } finally {
      this.busy = false
    }
  }

  private assignCurrentTo(label: string): void {
    if (!this.currentGarment) {
      this.setListening("Catalog or find a garment before assigning a closet zone.")
      return
    }
    const zone = this.storage.findZone(label)
    if (!zone) {
      this.setListening(`I don’t know “${label}” yet. Look at it and say “Label this ${label}.”`)
      return
    }
    this.currentGarment.zoneId = zone.id
    this.catalogUI.showGarment(this.currentGarment, zone, this.currentTexture)
    this.zones.show(zone)
    this.setStatus({state: "review", title: "Location assigned", detail: `${this.currentGarment.displayName} will be stored on the ${zone.label}. Say “Save it.”`})
    this.audio.speak(`Assigned to the ${zone.label}. Say save it.`)
  }

  private correctCategory(category: string): void {
    if (!this.currentGarment) return this.setListening("Catalog a garment before correcting it.")
    this.currentGarment.category = category
    this.currentGarment.displayName = `${this.titleCase(this.currentGarment.primaryColor)} ${this.titleCase(category)}`
    this.refreshCurrent(`Category changed to ${category}. Say “Save it.”`)
  }

  private correctColor(color: string): void {
    if (!this.currentGarment) return this.setListening("Catalog a garment before correcting it.")
    this.currentGarment.primaryColor = color
    this.currentGarment.displayName = `${this.titleCase(color)} ${this.titleCase(this.currentGarment.category)}`
    this.refreshCurrent(`Color changed to ${color}. Say “Save it.”`)
  }

  private addSeason(season: string): void {
    if (!this.currentGarment) return this.setListening("Catalog a garment before tagging it.")
    if (!this.currentGarment.seasonTags.includes(season)) this.currentGarment.seasonTags.push(season)
    this.refreshCurrent(`Marked as ${season}. Say “Save it.”`)
  }

  private async search(query: string): Promise<void> {
    const matches = this.storage.findGarments(query)
    if (!matches.length) {
      this.fail(`I couldn’t find anything matching “${query}.”`)
      return
    }
    await this.showSearchResult(matches[0], matches.length, query)
  }

  private async searchZone(label: string): Promise<void> {
    const matches = this.storage.itemsInZone(label)
    if (!matches.length) {
      this.fail(`Nothing is stored on the ${label}.`)
      return
    }
    await this.showSearchResult(matches[0], matches.length, label)
  }

  private async showSearchResult(garment: GarmentMetadata, count: number, query: string): Promise<void> {
    this.currentGarment = garment
    this.currentTexture = null
    if (garment.thumbnailBase64) {
      try {
        this.currentTexture = await this.camera.decodeStoredThumbnail(garment.thumbnailBase64)
      } catch (error) {
        print(`[Closette][Storage] Thumbnail decode warning: ${error}`)
      }
    }
    const zone = this.zoneFor(garment)
    this.catalogUI.showGarment(garment, zone, this.currentTexture)
    if (zone) this.zones.show(zone)
    const location = zone ? ` on the ${zone.label}` : ", but it has no saved closet location"
    this.setStatus({state: "success", title: `${count} match${count === 1 ? "" : "es"}`, detail: `${garment.displayName} is${location}. Search: “${query}”.`})
    this.audio.speak(`${garment.displayName} is${location}.`)
  }

  private openWardrobe(query?: string): void {
    const garments = query ? this.storage.findGarments(query) : this.storage.garments
    this.currentGarment = query
      ? garments[0] ?? null
      : garments.find((garment) => garment.demoThumbnailKey === "black-midi-skirt") ?? garments[0] ?? null
    this.catalogUI.showWardrobe(garments, query)
    this.catalogUI.setActions(
      "Add",
      () => this.sendCurrentToOutfit(),
      "Outfit",
      () => this.openOutfit()
    )
    this.setStatus({
      state: "success",
      title: query ? `${garments.length} wardrobe match${garments.length === 1 ? "" : "es"}` : "Wardrobe open",
      detail: garments.length ? "Select a garment or add the highlighted garment to an outfit." : "No garments match that filter."
    })
  }

  private selectGarment(query: string): void {
    const matches = this.storage.findGarments(query)
    if (!matches.length) {
      this.fail(`I could not find a wardrobe garment matching ${query}.`)
      return
    }
    this.currentGarment = matches[0]
    this.currentTexture = null
    this.openWardrobe(query)
    this.setStatus({state: "success", title: matches[0].displayName, detail: "Selected. Say Send this to outfit, or use the Add to outfit button."})
  }

  private sendCurrentToOutfit(): void {
    if (!this.currentGarment) {
      this.setListening("Open the wardrobe and select a garment first.")
      return
    }
    this.addGarmentIdToOutfit(this.currentGarment.id, false)
  }

  private addToOutfit(query: string, layer: boolean): void {
    const match = this.storage.findGarments(query)[0]
    if (!match) {
      this.fail(`I could not find ${query} in the wardrobe.`)
      return
    }
    this.currentGarment = match
    this.addGarmentIdToOutfit(match.id, layer)
  }

  private addGarmentIdToOutfit(garmentId: string, layer: boolean): void {
    if (!this.currentOutfitGarmentIds.includes(garmentId)) this.currentOutfitGarmentIds.push(garmentId)
    this.openOutfit()
    const garment = this.storage.garments.find((item) => item.id === garmentId)
    this.setStatus({
      state: "success",
      title: layer ? "Layer added" : "Added to outfit",
      detail: `${garment?.displayName ?? "Garment"} is in the current outfit.`
    })
  }

  private openOutfit(): void {
    const garments = this.storage.garmentsByIds(this.currentOutfitGarmentIds)
    const saved = this.currentSavedOutfitId ? this.storage.outfitById(this.currentSavedOutfitId) : undefined
    this.catalogUI.showOutfit(garments, saved?.name ?? "Current outfit")
    this.catalogUI.setActions(
      "Save",
      () => this.saveOutfit(saved?.name ?? "My Outfit"),
      "Clear",
      () => this.clearOutfit()
    )
  }

  private newOutfit(): void {
    this.currentOutfitGarmentIds = []
    this.openOutfit()
    this.setListening("New outfit started. Add garments from your wardrobe.")
  }

  private removeFromOutfit(query: string): void {
    const matchingIds = this.storage.findGarments(query).map((garment) => garment.id)
    const before = this.currentOutfitGarmentIds.length
    this.currentOutfitGarmentIds = this.currentOutfitGarmentIds.filter((id) => !matchingIds.includes(id))
    if (this.currentOutfitGarmentIds.length === before) {
      this.setListening(`There is no ${query} in the current outfit.`)
      return
    }
    this.currentSavedOutfitId = null
    this.openOutfit()
    this.setListening(`${query} removed from the outfit.`)
  }

  private clearOutfit(): void {
    this.currentOutfitGarmentIds = []
    this.currentSavedOutfitId = null
    this.openOutfit()
    this.setListening("The current outfit is clear.")
  }

  private saveOutfit(name: string): void {
    const outfit = this.saveCurrentOutfitRecord(name)
    if (!outfit) return
    const garments = this.storage.garmentsByIds(outfit.garmentIds)
    this.catalogUI.showSavedOutfit(outfit, garments)
    this.catalogUI.setActions("Reopen", () => this.openOutfit(), "Delete", () => this.deleteOutfit(outfit.name))
    this.audio.success()
    this.setStatus({state: "success", title: "Outfit saved", detail: `${outfit.name} is available in Saved Outfits and the weekly planner.`})
  }

  private saveCurrentOutfitRecord(name: string): SavedOutfit | null {
    if (!this.currentOutfitGarmentIds.length) {
      this.setListening("Add at least one garment before saving an outfit.")
      return null
    }
    const existing = this.currentSavedOutfitId ? this.storage.outfitById(this.currentSavedOutfitId) : undefined
    const outfit: SavedOutfit = {
      id: existing?.id ?? `outfit-${Math.round(getTime() * 1000)}`,
      name: name.trim() ? this.titleCase(name.trim()) : existing?.name || "My Outfit",
      garmentIds: this.currentOutfitGarmentIds.slice(),
      occasion: existing?.occasion,
      seasonTags: existing?.seasonTags,
      weatherTags: existing?.weatherTags,
      createdAt: existing?.createdAt ?? getTime()
    }
    this.storage.saveOutfit(outfit)
    this.currentSavedOutfitId = outfit.id
    return outfit
  }

  private openSavedOutfits(): void {
    const outfits = this.storage.outfits
    const firstGarments = outfits[0] ? this.storage.garmentsByIds(outfits[0].garmentIds) : []
    this.catalogUI.showSavedOutfits(outfits, firstGarments)
    if (outfits[0]) {
      this.catalogUI.setActions(
        "Open",
        () => this.openSavedOutfit(outfits[0].name),
        "Delete",
        () => this.deleteOutfit(outfits[0].name)
      )
    } else {
      this.catalogUI.setActions("Wardrobe", () => this.openWardrobe(), "New", () => this.newOutfit())
    }
    this.setStatus({state: "success", title: "Saved outfits", detail: `${outfits.length} saved outfit${outfits.length === 1 ? "" : "s"}.`})
  }

  private openSavedOutfit(name: string): void {
    const outfit = this.storage.findOutfit(name)
    if (!outfit) {
      this.fail(`I could not find a saved outfit named ${name}.`)
      return
    }
    this.currentSavedOutfitId = outfit.id
    this.currentOutfitGarmentIds = outfit.garmentIds.slice()
    const garments = this.storage.garmentsByIds(outfit.garmentIds)
    this.catalogUI.showSavedOutfit(outfit, garments)
    this.catalogUI.setActions("Reopen", () => this.openOutfit(), "Delete", () => this.deleteOutfit(outfit.name))
    this.setStatus({state: "success", title: outfit.name, detail: "Saved outfit open. Reopen it in the builder, delete it, or assign it to a weekday."})
  }

  private deleteOutfit(name: string): void {
    const outfit = name ? this.storage.findOutfit(name) : this.currentSavedOutfitId ? this.storage.outfitById(this.currentSavedOutfitId) : undefined
    if (!outfit || !this.storage.deleteOutfit(outfit.id)) {
      this.fail(`I could not find a saved outfit named ${name}.`)
      return
    }
    if (this.currentSavedOutfitId === outfit.id) {
      this.currentSavedOutfitId = null
      this.currentOutfitGarmentIds = []
    }
    this.openSavedOutfits()
    this.setStatus({state: "success", title: "Outfit deleted", detail: `${outfit.name} and its weekday assignments were removed.`})
  }

  private suggestOutfit(query: string): void {
    const matches = this.storage.findGarments(query)
    const source = matches.length ? matches : this.storage.garments
    const selected: GarmentMetadata[] = []
    source.forEach((garment) => {
      if (selected.length < 4 && !selected.some((item) => item.category === garment.category)) selected.push(garment)
    })
    this.currentOutfitGarmentIds = selected.map((garment) => garment.id)
    this.currentSavedOutfitId = null
    this.openOutfit()
    this.setStatus({state: "success", title: "Outfit suggestion", detail: `Built a ${query} outfit with ${selected.length} wardrobe pieces.`})
  }

  private openPlanner(): void {
    this.catalogUI.showPlanner(this.storage.weeklyPlan, this.storage.outfits)
    this.catalogUI.setActions("Wardrobe", () => this.openWardrobe(), "Outfit", () => this.openOutfit())
    this.setStatus({state: "success", title: "Weekly planner", detail: "Your persisted Monday through Sunday outfit plan is open."})
  }

  private planCurrentOutfit(day: Weekday): void {
    let outfit = this.currentSavedOutfitId ? this.storage.outfitById(this.currentSavedOutfitId) : undefined
    if (!outfit) outfit = this.saveCurrentOutfitRecord(`${this.titleCase(day)} Outfit`) ?? undefined
    if (!outfit || !this.storage.assignOutfitToDay(outfit.id, day)) return
    this.openPlanner()
    this.audio.success()
    this.setStatus({state: "success", title: `${this.titleCase(day)} planned`, detail: `${outfit.name} is assigned to ${this.titleCase(day)}.`})
  }

  private planNamedOutfit(name: string, day: Weekday): void {
    const outfit = this.storage.findOutfit(name)
    if (!outfit || !this.storage.assignOutfitToDay(outfit.id, day)) {
      this.fail(`I could not find a saved outfit named ${name}.`)
      return
    }
    this.openPlanner()
    this.setStatus({state: "success", title: `${this.titleCase(day)} planned`, detail: `${outfit.name} is assigned to ${this.titleCase(day)}.`})
  }

  private showPlannedOutfit(day: Weekday, reopen: boolean): void {
    const outfit = this.storage.outfitForDay(day)
    if (!outfit) {
      this.setListening(`Nothing is planned for ${this.titleCase(day)} yet.`)
      return
    }
    this.currentSavedOutfitId = outfit.id
    this.currentOutfitGarmentIds = outfit.garmentIds.slice()
    if (reopen) {
      this.openOutfit()
    } else {
      this.catalogUI.showSavedOutfit(outfit, this.storage.garmentsByIds(outfit.garmentIds))
      this.catalogUI.setActions("Reopen", () => this.openOutfit(), "Planner", () => this.openPlanner())
    }
    this.setStatus({state: "success", title: this.titleCase(day), detail: `${outfit.name} is planned for ${this.titleCase(day)}.`})
  }

  private movePlannedOutfit(from: Weekday, to: Weekday): void {
    if (!this.storage.movePlannedOutfit(from, to)) {
      this.setListening(`Nothing is planned for ${this.titleCase(from)}.`)
      return
    }
    this.openPlanner()
    this.setStatus({state: "success", title: "Plan moved", detail: `${this.titleCase(from)}'s outfit moved to ${this.titleCase(to)}.`})
  }

  private clearPlannedDay(day: Weekday): void {
    this.storage.clearPlannedDay(day)
    this.openPlanner()
    this.setStatus({state: "success", title: `${this.titleCase(day)} cleared`, detail: "The saved outfit remains available; only the weekday assignment was removed."})
  }

  private resetOutfitsAndPlanner(): void {
    this.storage.resetOutfitsAndPlanner()
    this.currentOutfitGarmentIds = []
    this.currentSavedOutfitId = null
    this.openWardrobe()
    this.setStatus({state: "success", title: "Outfits reset", detail: "Saved outfits and weekday plans were cleared. Wardrobe garments were preserved."})
  }

  private refreshCurrent(detail: string): void {
    if (!this.currentGarment) return
    this.catalogUI.showGarment(this.currentGarment, this.zoneFor(this.currentGarment), this.currentTexture)
    this.setStatus({state: "review", title: this.currentGarment.displayName, detail})
  }

  private zoneFor(garment: GarmentMetadata): ClosetZone | undefined {
    return garment.zoneId ? this.storage.zones.find((zone) => zone.id === garment.zoneId) : undefined
  }

  private setListening(detail: string, transcript?: string): void {
    this.setStatus({state: "listening", title: "Listening", detail, transcript})
  }

  private fail(message: string): void {
    this.audio?.error()
    this.setStatus({state: "error", title: "Closette needs a moment", detail: message})
    this.audio?.speak(message)
    print(`[Closette][Error] ${message}`)
  }

  private setStatus(status: UIStatus): void {
    this.assistantUI.setStatus(status)
  }

  private delay(seconds: number): Promise<void> {
    return new Promise((resolve) => {
      const event = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
      event.bind(() => resolve())
      event.reset(seconds)
    })
  }

  private titleCase(value: string): string {
    return value.replace(/\b\w/g, (letter) => letter.toUpperCase())
  }
}
