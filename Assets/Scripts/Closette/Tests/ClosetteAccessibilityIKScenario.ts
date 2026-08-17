import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"

@component
export class ClosetteAccessibilityIKScenario extends Scenario {
  private readonly interactor = createIKInteractor()

  async run(): Promise<void> {
    await sleep(3500)
    const winterFallback = findInteractableByName("Fallback-Find winter")
    await this.interactor.trigger(winterFallback)
    await sleep(600)
    expect(findSceneObjectByName("Closette Catalog Card").enabled).toBe(true)
  }
}
