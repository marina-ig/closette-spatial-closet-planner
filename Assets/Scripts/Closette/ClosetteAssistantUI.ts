import {BackPlate} from "SpectaclesUIKit.lspkg/Scripts/BackPlate"
import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {ElementContent} from "SpectaclesUIKit.lspkg/Scripts/Components/Content/ElementContent"
import {FlexItem} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {
  FlexAlign,
  FlexAlignSelf,
  FlexDirection,
  FlexJustify
} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {CLOSETTE_COLORS, styleText} from "./ClosetteUITheme"
import {UIStatus} from "./ClosetteTypes"
import {RoundedRectangle} from "SpectaclesUIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"

const WIDTH = 34
const HEIGHT = 23
const PAD = 1.5

@component
export class ClosetteAssistantUI extends BaseScriptComponent {
  @input font!: Font
  @input micTexture!: Texture
  @input imageMaterial!: Material

  public onDemoAdd: (() => void) | null = null
  public onDemoSearch: (() => void) | null = null

  private stateText!: Text
  private titleText!: Text
  private detailText!: Text
  private transcriptText!: Text
  private initialized = false
  private pendingStatus: UIStatus | null = null

  onAwake(): void {
    this.sceneObject.createComponent("Component.Canvas")
    const plate = this.sceneObject.createComponent(BackPlate.getTypeName()) as BackPlate
    plate.style = "simple"
    plate.size = new vec2(WIDTH, HEIGHT)
    plate.onInitialized.add(() => this.stylePlate())

    const content = this.obj(this.sceneObject, "AssistantContent", new vec3(0, 0, 0.6))
    const column = content.createComponent(FlexLayout.getTypeName()) as FlexLayout
    column.width = WIDTH
    column.height = HEIGHT
    column.direction = FlexDirection.Column
    column.alignItems = FlexAlign.Stretch
    column.justifyContent = FlexJustify.Start
    column.rowGap = 0.45
    column.paddingTop = PAD
    column.paddingBottom = PAD
    column.paddingLeft = PAD
    column.paddingRight = PAD

    this.stateText = this.addText(content, "State", "PRIVACY · VOICE + CAMERA ON COMMAND", 1.5, "Caption", CLOSETTE_COLORS.gold)
    this.addIcon(content)
    this.titleText = this.addText(content, "Title", "Closette", 2.6, "Title", CLOSETTE_COLORS.pearl)
    this.detailText = this.addText(
      content,
      "Detail",
      "Your mic transcribes command sessions; camera captures only after a spoken request. Frames and transcripts are not retained.",
      5.0,
      "Body",
      CLOSETTE_COLORS.cream
    )
    this.transcriptText = this.addText(content, "Transcript", 'Say “Add an item” or “Where is my black cardigan?”', 2.4, "Caption", CLOSETTE_COLORS.pearl)
    this.addFallbackRow(content)
    this.initialized = true
    if (this.pendingStatus) {
      this.setStatus(this.pendingStatus)
      this.pendingStatus = null
    }
  }

  setStatus(status: UIStatus): void {
    if (!this.initialized) {
      this.pendingStatus = status
      return
    }
    this.stateText.text = status.state.toUpperCase()
    this.titleText.text = status.title
    this.detailText.text = status.detail
    this.transcriptText.text = status.transcript ? `“${status.transcript}”` : "Voice command session · no transcript saved"
    this.stateText.textFill.color = this.stateColor(status.state)
  }

  private addFallbackRow(parent: SceneObject): void {
    const row = this.obj(parent, "AccessibilityFallback")
    const flex = row.createComponent(FlexLayout.getTypeName()) as FlexLayout
    flex.width = WIDTH - PAD * 2
    flex.height = 3.2
    flex.direction = FlexDirection.Row
    flex.alignItems = FlexAlign.Center
    flex.justifyContent = FlexJustify.Center
    flex.columnGap = 0.8
    const item = row.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideHeight = 3.2
    item.alignSelf = FlexAlignSelf.Stretch
    this.addButton(row, "Demo add", () => this.onDemoAdd?.())
    this.addButton(row, "Find winter", () => this.onDemoSearch?.())
  }

  private addIcon(parent: SceneObject): void {
    const object = this.obj(parent, "ListeningIcon")
    object.getTransform().setLocalScale(new vec3(1.8, 1.8, 1))
    const image = object.createComponent("Component.Image") as Image
    image.mainMaterial = this.imageMaterial.clone()
    image.mainPass.baseTex = this.micTexture
    const item = object.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideWidth = 1.8
    item.overrideHeight = 1.8
    item.alignSelf = FlexAlignSelf.Center
  }

  private addButton(parent: SceneObject, label: string, callback: () => void): void {
    const object = this.obj(parent, `Fallback-${label}`)
    const button = object.createComponent(Button.getTypeName()) as Button
    button.size = new vec3(13, 2.7, 1)
    const content = object.createComponent(ElementContent.getTypeName()) as ElementContent
    content.text = label
    content.textSize = 34
    const item = object.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideWidth = 13
    item.overrideHeight = 2.7
    button.onTriggerUp.add(callback)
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

  private obj(parent: SceneObject, name: string, position?: vec3): SceneObject {
    const object = global.scene.createSceneObject(name)
    object.setParent(parent)
    if (position) {
      object.getTransform().setLocalPosition(position)
    }
    return object
  }

  private stateColor(state: UIStatus["state"]): vec4 {
    if (state === "success") return CLOSETTE_COLORS.success
    if (state === "error") return CLOSETTE_COLORS.warning
    if (state === "processing" || state === "capturing") return CLOSETTE_COLORS.gold
    return CLOSETTE_COLORS.rose
  }

  private stylePlate(): void {
    const visual = this.sceneObject.getComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    if (!visual) return
    visual.gradient = false
    visual.backgroundColor = new vec4(0.25, 0.14, 0.2, 0.9)
    visual.opacity = 0.9
    visual.border = true
    visual.borderSize = 0.055
    visual.borderColor = CLOSETTE_COLORS.gold
    visual.cornerRadius = 0.16
  }
}
