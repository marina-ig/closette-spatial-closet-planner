import {BackPlate} from "SpectaclesUIKit.lspkg/Scripts/BackPlate"
import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {ElementContent} from "SpectaclesUIKit.lspkg/Scripts/Components/Content/ElementContent"
import {FlexItem} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexAlign, FlexAlignSelf, FlexDirection, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {CLOSETTE_COLORS, styleText} from "./ClosetteUITheme"
import {ClosetZone, GarmentMetadata, SavedOutfit, Weekday, WeeklyPlan} from "./ClosetteTypes"
import {RoundedRectangle} from "SpectaclesUIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"

const WIDTH = 30
const HEIGHT = 38
const PAD = 1.4
const IMPORTED_GARMENT_KEYS = [
  "black-midi-skirt",
  "light-wash-jeans",
  "cream-trousers",
  "black-mary-janes",
  "cream-loafers",
  "soft-pink-dress",
  "rose-pearl-mini-bag"
]

@component
export class ClosetteCatalogUI extends BaseScriptComponent {
  @input font!: Font
  @input imageMaterial!: Material
  @input blackCardigan!: Texture
  @input creamBlouse!: Texture
  @input roseCoat!: Texture
  @input
  @allowUndefined
  blackMidiSkirt!: Texture
  @input
  @allowUndefined
  lightWashJeans!: Texture
  @input
  @allowUndefined
  creamTrousers!: Texture
  @input
  @allowUndefined
  blackMaryJanes!: Texture
  @input
  @allowUndefined
  creamLoafers!: Texture
  @input
  @allowUndefined
  softPinkDress!: Texture
  @input
  @allowUndefined
  rosePearlMiniBag!: Texture

  public onSave: (() => void) | null = null
  public onCancel: (() => void) | null = null

  private badgeText!: Text
  private image!: Image
  private nameText!: Text
  private metaText!: Text
  private locationText!: Text
  private primaryActionContent!: ElementContent
  private secondaryActionContent!: ElementContent
  private primaryAction: (() => void) | null = null
  private secondaryAction: (() => void) | null = null
  private initialized = false
  private pending: {garment: GarmentMetadata; zone?: ClosetZone; texture?: Texture | null} | null = null
  private pendingView: (() => void) | null = null

  onAwake(): void {
    this.sceneObject.createComponent("Component.Canvas")
    const plate = this.sceneObject.createComponent(BackPlate.getTypeName()) as BackPlate
    plate.style = "simple"
    plate.size = new vec2(WIDTH, HEIGHT)
    plate.onInitialized.add(() => this.stylePlate())
    const content = this.obj(this.sceneObject, "CatalogContent", new vec3(0, 0, 0.6))
    const column = content.createComponent(FlexLayout.getTypeName()) as FlexLayout
    column.width = WIDTH
    column.height = HEIGHT
    column.direction = FlexDirection.Column
    column.alignItems = FlexAlign.Stretch
    column.justifyContent = FlexJustify.Start
    column.rowGap = 0.55
    column.paddingTop = PAD
    column.paddingBottom = PAD
    column.paddingLeft = PAD
    column.paddingRight = PAD

    this.badgeText = this.addText(content, "RibbonBadge", "DEMO CATALOG · PEARL EDITION", 1.5, "Caption", CLOSETTE_COLORS.gold)
    this.image = this.addImage(content)
    this.nameText = this.addText(content, "GarmentName", "Closette catalog", 3.0, "Heading", CLOSETTE_COLORS.pearl)
    this.metaText = this.addText(content, "Metadata", "Your garment details will appear here.", 7.4, "Body", CLOSETTE_COLORS.cream)
    this.locationText = this.addText(content, "Location", "No closet zone assigned", 2.4, "Caption", CLOSETTE_COLORS.gold)
    this.addActionRow(content)
    this.initialized = true
    if (this.pendingView) {
      const view = this.pendingView
      this.pendingView = null
      view()
    }
    if (this.pending) {
      const value = this.pending
      this.pending = null
      this.showGarment(value.garment, value.zone, value.texture)
    }
  }

  showGarment(garment: GarmentMetadata, zone?: ClosetZone, texture?: Texture | null): void {
    if (!this.initialized) {
      this.pending = {garment, zone, texture}
      return
    }
    this.sceneObject.enabled = true
    this.badgeText.text = garment.source === "demo" ? "DEMO FALLBACK · READY FOR JUDGING" : "LIVE CAMERA · AI RECOGNITION"
    this.nameText.text = garment.displayName
    this.metaText.text = [
      `${garment.primaryColor}${garment.secondaryColor && garment.secondaryColor !== "none" ? ` + ${garment.secondaryColor}` : ""} · ${garment.pattern}`,
      `${garment.category} · ${garment.seasonTags.join(" / ")}`,
      garment.styleTags.length ? garment.styleTags.join(" · ") : "No style tags",
      `Recognition confidence ${Math.round(garment.confidence * 100)}%`
    ].join("\n")
    this.locationText.text = zone ? `⌖ ${zone.label}` : "Say “Store this on the top shelf.”"
    const finalTexture = texture ?? this.textureForKey(garment.demoThumbnailKey)
    if (finalTexture) {
      this.image.mainPass.baseTex = finalTexture
    }
    this.setActions("Save", () => this.onSave?.(), "Cancel", () => this.onCancel?.())
  }

  showWardrobe(garments: GarmentMetadata[], query?: string): void {
    if (!this.initialized) {
      const snapshot = garments.slice()
      this.pendingView = () => this.showWardrobe(snapshot, query)
      return
    }
    const imported = garments.filter((garment) => !!garment.demoThumbnailKey && IMPORTED_GARMENT_KEYS.includes(garment.demoThumbnailKey))
    const visible = !query && imported.length ? imported : garments
    this.sceneObject.enabled = true
    this.badgeText.text = !query && imported.length
      ? `WARDROBE | ${garments.length} TOTAL | ${imported.length} IMPORTED`
      : `WARDROBE | ${garments.length} GARMENT${garments.length === 1 ? "" : "S"}`
    this.nameText.text = query ? `Results for ${query}` : "My wardrobe"
    this.metaText.text = visible.length
      ? visible.slice(0, 7).map((garment, index) => `${index + 1}. ${garment.displayName}`).join("\n")
      : "No garments match this view."
    this.locationText.text = "Say Select cream trousers, or Add black skirt to outfit."
    if (visible[0]) this.applyGarmentTexture(visible[0])
  }

  showOutfit(garments: GarmentMetadata[], name: string = "Current outfit"): void {
    if (!this.initialized) {
      const snapshot = garments.slice()
      this.pendingView = () => this.showOutfit(snapshot, name)
      return
    }
    this.sceneObject.enabled = true
    this.badgeText.text = `OUTFIT BUILDER | ${garments.length} ITEM${garments.length === 1 ? "" : "S"}`
    this.nameText.text = name
    this.metaText.text = garments.length
      ? garments.map((garment) => `- ${garment.displayName}`).join("\n")
      : "Start with Add cream blouse to outfit."
    this.locationText.text = "Say Save outfit as Pearl Monday, or plan it for a weekday."
    if (garments[0]) this.applyGarmentTexture(garments[0])
  }

  showSavedOutfits(outfits: SavedOutfit[], garmentsForFirst: GarmentMetadata[] = []): void {
    if (!this.initialized) {
      const outfitSnapshot = outfits.slice()
      const garmentSnapshot = garmentsForFirst.slice()
      this.pendingView = () => this.showSavedOutfits(outfitSnapshot, garmentSnapshot)
      return
    }
    this.sceneObject.enabled = true
    this.badgeText.text = `SAVED OUTFITS | ${outfits.length}`
    this.nameText.text = outfits.length ? "Saved outfits" : "No saved outfits yet"
    this.metaText.text = outfits.length
      ? outfits.map((outfit, index) => `${index + 1}. ${outfit.name} | ${outfit.garmentIds.length} items`).join("\n")
      : "Build an outfit, then say Save outfit as Weekend Rose."
    this.locationText.text = "Say Open outfit Weekend Rose, or Delete outfit Weekend Rose."
    if (garmentsForFirst[0]) this.applyGarmentTexture(garmentsForFirst[0])
  }

  showSavedOutfit(outfit: SavedOutfit, garments: GarmentMetadata[]): void {
    if (!this.initialized) {
      const garmentSnapshot = garments.slice()
      this.pendingView = () => this.showSavedOutfit(outfit, garmentSnapshot)
      return
    }
    this.sceneObject.enabled = true
    this.badgeText.text = "SAVED OUTFIT"
    this.nameText.text = outfit.name
    this.metaText.text = garments.length
      ? garments.map((garment) => `- ${garment.displayName}`).join("\n")
      : "This outfit no longer has available garments."
    this.locationText.text = "Ready to reopen, delete, or assign to a weekday."
    if (garments[0]) this.applyGarmentTexture(garments[0])
  }

  showPlanner(plan: WeeklyPlan, outfits: SavedOutfit[]): void {
    if (!this.initialized) {
      const outfitSnapshot = outfits.slice()
      const planSnapshot = {...plan}
      this.pendingView = () => this.showPlanner(planSnapshot, outfitSnapshot)
      return
    }
    const days: Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
    this.sceneObject.enabled = true
    this.badgeText.text = "WEEKLY PLANNER | PERSISTED"
    this.nameText.text = "Outfit plan"
    this.metaText.text = days.map((day) => {
      const outfit = plan[day] ? outfits.find((item) => item.id === plan[day]) : undefined
      return `${this.titleCase(day)} | ${outfit?.name ?? "Open"}`
    }).join("\n")
    this.locationText.text = "Say Plan Pearl Monday for Tuesday, or Clear Tuesday plan."
  }

  setActions(primaryLabel: string, primary: (() => void) | null, secondaryLabel: string, secondary: (() => void) | null): void {
    this.primaryAction = primary
    this.secondaryAction = secondary
    if (this.primaryActionContent) this.primaryActionContent.text = primaryLabel
    if (this.secondaryActionContent) this.secondaryActionContent.text = secondaryLabel
  }

  hide(): void {
    this.sceneObject.enabled = false
  }

  private addImage(parent: SceneObject): Image {
    const object = this.obj(parent, "GarmentThumbnail")
    object.getTransform().setLocalScale(new vec3(15, 15, 1))
    const image = object.createComponent("Component.Image") as Image
    image.mainMaterial = this.imageMaterial.clone()
    image.mainPass.baseTex = this.blackCardigan
    const item = object.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideHeight = 15
    item.overrideWidth = 15
    item.alignSelf = FlexAlignSelf.Center
    return image
  }

  private addActionRow(parent: SceneObject): void {
    const row = this.obj(parent, "AccessibilityActions")
    const flex = row.createComponent(FlexLayout.getTypeName()) as FlexLayout
    flex.width = WIDTH - PAD * 2
    flex.height = 3.3
    flex.direction = FlexDirection.Row
    flex.alignItems = FlexAlign.Center
    flex.justifyContent = FlexJustify.Center
    flex.columnGap = 0.8
    const item = row.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideHeight = 3.3
    this.primaryActionContent = this.addButton(row, "Save", () => this.primaryAction?.())
    this.secondaryActionContent = this.addButton(row, "Cancel", () => this.secondaryAction?.())
  }

  private addButton(parent: SceneObject, label: string, callback: () => void): ElementContent {
    const object = this.obj(parent, `Action-${label}`)
    const button = object.createComponent(Button.getTypeName()) as Button
    button.size = new vec3(11.5, 2.8, 1)
    const content = object.createComponent(ElementContent.getTypeName()) as ElementContent
    content.text = label
    content.textSize = 34
    const item = object.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideWidth = 11.5
    item.overrideHeight = 2.8
    button.onTriggerUp.add(callback)
    return content
  }

  private addText(
    parent: SceneObject,
    name: string,
    label: string,
    height: number,
    role: "Title" | "Heading" | "Body" | "Caption",
    color: vec4
  ): Text {
    const object = this.obj(parent, name)
    const text = object.createComponent("Component.Text") as Text
    text.text = label
    styleText(text, role, this.font, color)
    const item = object.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideHeight = height
    item.alignSelf = FlexAlignSelf.Stretch
    return text
  }

  private textureForKey(key?: string): Texture | null {
    if (key === "cream-blouse") return this.creamBlouse
    if (key === "rose-coat") return this.roseCoat
    if (key === "black-cardigan") return this.blackCardigan
    if (key === "black-midi-skirt") return this.blackMidiSkirt ?? null
    if (key === "light-wash-jeans") return this.lightWashJeans ?? null
    if (key === "cream-trousers") return this.creamTrousers ?? null
    if (key === "black-mary-janes") return this.blackMaryJanes ?? null
    if (key === "cream-loafers") return this.creamLoafers ?? null
    if (key === "soft-pink-dress") return this.softPinkDress ?? null
    if (key === "rose-pearl-mini-bag") return this.rosePearlMiniBag ?? null
    return null
  }

  private applyGarmentTexture(garment: GarmentMetadata): void {
    const texture = this.textureForKey(garment.demoThumbnailKey)
    if (texture) this.image.mainPass.baseTex = texture
  }

  private titleCase(value: string): string {
    return value.replace(/\b\w/g, (letter) => letter.toUpperCase())
  }

  private obj(parent: SceneObject, name: string, position?: vec3): SceneObject {
    const object = global.scene.createSceneObject(name)
    object.setParent(parent)
    if (position) object.getTransform().setLocalPosition(position)
    return object
  }

  private stylePlate(): void {
    const visual = this.sceneObject.getComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    if (!visual) return
    visual.gradient = false
    visual.backgroundColor = new vec4(0.2, 0.11, 0.16, 0.92)
    visual.opacity = 0.92
    visual.border = true
    visual.borderSize = 0.06
    visual.borderColor = CLOSETTE_COLORS.gold
    visual.cornerRadius = 0.18
  }
}
