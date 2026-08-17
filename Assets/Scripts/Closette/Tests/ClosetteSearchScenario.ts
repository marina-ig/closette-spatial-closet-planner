import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {ClosetteMain} from "../ClosetteMain"

@component
export class ClosetteSearchScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(3500)
    const mainObject = findSceneObjectByName("Closette")
    const main = mainObject.getComponent(ClosetteMain.getTypeName()) as ClosetteMain
    main.debugInjectCommand("Show me my winter tops")
    await sleep(500)

    const catalog = findSceneObjectByName("Closette Catalog Card")
    const name = (findSceneObjectByName("GarmentName").getComponent("Component.Text") as Text).text
    expect(catalog.enabled).toBe(true)
    expect(name.includes("Cardigan")).toBe(true)
  }
}
