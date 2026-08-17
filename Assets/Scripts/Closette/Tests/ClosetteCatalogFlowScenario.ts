import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {ClosetteMain} from "../ClosetteMain"

@component
export class ClosetteCatalogFlowScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(3500)

    const mainObject = findSceneObjectByName("Closette")
    const main = mainObject.getComponent(ClosetteMain.getTypeName()) as ClosetteMain
    const catalog = findSceneObjectByName("Closette Catalog Card")
    const marker = findSceneObjectByName("Closette Zone Highlight")

    expect(catalog.enabled).toBe(false)
    await main.debugCatalogDemo()
    await sleep(250)

    expect(catalog.enabled).toBe(true)
    expect(this.text("GarmentName").includes("Black Ribbed Cardigan")).toBe(true)

    main.debugInjectCommand("Store this on the top shelf")
    await sleep(250)
    expect(this.text("Location").includes("top shelf")).toBe(true)
    expect(marker.enabled).toBe(true)

    main.debugInjectCommand("Save it")
    await sleep(250)
    expect(this.text("Title").includes("Saved to Closette")).toBe(true)

    main.debugInjectCommand("Where is my black cardigan")
    await sleep(500)
    expect(this.text("GarmentName").includes("Black Ribbed Cardigan")).toBe(true)
    expect(this.text("Location").includes("top shelf")).toBe(true)
    expect(marker.enabled).toBe(true)
  }

  private text(objectName: string): string {
    const object = findSceneObjectByName(objectName)
    return (object.getComponent("Component.Text") as Text).text
  }
}
