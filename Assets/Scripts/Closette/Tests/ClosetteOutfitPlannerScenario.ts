import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {ClosetteCatalogStorage} from "../ClosetteCatalogStorage"
import {ClosetteMain} from "../ClosetteMain"

@component
export class ClosetteOutfitPlannerScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(3500)

    const mainObject = findSceneObjectByName("Closette")
    const main = mainObject.getComponent(ClosetteMain.getTypeName()) as ClosetteMain
    const catalog = findSceneObjectByName("Closette Catalog Card")

    main.debugInjectCommand("Reset demo")
    await sleep(250)
    main.debugInjectCommand("Open wardrobe")
    await sleep(250)

    expect(catalog.enabled).toBe(true)
    expect(this.text("RibbonBadge").includes("7 IMPORTED")).toBe(true)

    const importedGarments = [
      ["Select black skirt", "Black Midi Skirt"],
      ["Select light wash jeans", "Light Wash Jeans"],
      ["Select cream trousers", "Cream Tailored Trousers"],
      ["Select black Mary Janes", "Black Mary Janes"],
      ["Select cream loafers", "Cream Loafers"],
      ["Select soft pink dress", "Soft Pink Dress"],
      ["Select rose pearl mini bag", "Rose Pearl Mini Bag"]
    ]
    for (const garment of importedGarments) {
      main.debugInjectCommand(garment[0])
      await sleep(100)
      expect(this.text("Metadata").includes(garment[1])).toBe(true)
      const thumbnail = findSceneObjectByName("GarmentThumbnail").getComponent("Component.Image") as Image
      expect(thumbnail.mainPass.baseTex !== null).toBe(true)
    }

    main.debugInjectCommand("Add cream blouse to outfit")
    await sleep(150)
    main.debugInjectCommand("Add black skirt to outfit")
    await sleep(150)
    expect(this.text("Metadata").includes("Cream Silk Blouse")).toBe(true)
    expect(this.text("Metadata").includes("Black Midi Skirt")).toBe(true)

    main.debugInjectCommand("Save outfit as Pearl Monday")
    await sleep(150)
    expect(this.text("GarmentName")).toBe("Pearl Monday")

    main.debugInjectCommand("Plan Pearl Monday for Tuesday")
    await sleep(150)
    expect(this.text("Metadata").includes("Tuesday | Pearl Monday")).toBe(true)

    main.debugInjectCommand("Open Tuesday's outfit")
    await sleep(150)
    expect(this.text("GarmentName")).toBe("Pearl Monday")

    main.debugInjectCommand("Open outfit Pearl Monday")
    await sleep(150)
    expect(this.text("RibbonBadge")).toBe("SAVED OUTFIT")
    main.debugInjectCommand("Open outfit")
    await sleep(150)

    main.debugInjectCommand("Add rose pearl mini bag to outfit")
    await sleep(150)
    main.debugInjectCommand("Save outfit as Pearl Monday")
    await sleep(150)
    expect(this.text("Metadata").includes("Rose Pearl Mini Bag")).toBe(true)

    const persisted = new ClosetteCatalogStorage()
    const persistedOutfit = persisted.findOutfit("Pearl Monday")
    expect(persisted.garments.length >= 10).toBe(true)
    expect(persistedOutfit?.garmentIds.length).toBe(3)
    expect(persisted.outfitForDay("tuesday")?.name).toBe("Pearl Monday")
    print(`[Closette][LEAF] Persistence readback passed with ${persisted.garments.length} garments.`)

    main.debugInjectCommand("Move Tuesday's outfit to Wednesday")
    await sleep(150)
    expect(this.text("Metadata").includes("Tuesday | Open")).toBe(true)
    expect(this.text("Metadata").includes("Wednesday | Pearl Monday")).toBe(true)

    main.debugInjectCommand("Clear Wednesday plan")
    await sleep(150)
    expect(this.text("Metadata").includes("Wednesday | Open")).toBe(true)

    main.debugInjectCommand("Delete outfit Pearl Monday")
    await sleep(150)
    expect(this.text("RibbonBadge")).toBe("SAVED OUTFITS | 0")

    const cleaned = new ClosetteCatalogStorage()
    expect(cleaned.findOutfit("Pearl Monday") === undefined).toBe(true)
    expect(cleaned.weeklyPlan.wednesday).toBeNull()
    print("[Closette][LEAF] Wardrobe, saved-outfit, planner, and cleanup flow passed.")
  }

  private text(objectName: string): string {
    const object = findSceneObjectByName(objectName)
    return (object.getComponent("Component.Text") as Text).text
  }
}
