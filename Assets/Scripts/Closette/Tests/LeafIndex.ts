import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {ClosetteAccessibilityIKScenario} from "./ClosetteAccessibilityIKScenario"
import {ClosetteCatalogFlowScenario} from "./ClosetteCatalogFlowScenario"
import {ClosetteOutfitPlannerScenario} from "./ClosetteOutfitPlannerScenario"
import {ClosetteSearchScenario} from "./ClosetteSearchScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "closette-catalog-flow", typename: ClosetteCatalogFlowScenario.getTypeName()},
    {id: "closette-outfit-planner", typename: ClosetteOutfitPlannerScenario.getTypeName()},
    {id: "closette-search", typename: ClosetteSearchScenario.getTypeName()},
    {id: "closette-accessibility-ik", typename: ClosetteAccessibilityIKScenario.getTypeName()}
  ]
}
