import {VoiceIntent, Weekday} from "./ClosetteTypes"

const DAY_PATTERN = "(monday|tuesday|wednesday|thursday|friday|saturday|sunday)"

export class ClosetteCommandRouter {
  parse(rawTranscript: string): VoiceIntent {
    const text = this.normalize(rawTranscript)
    if (!text) {
      return {kind: "unknown", transcript: rawTranscript}
    }
    if (this.hasAny(text, ["add an item", "catalog this", "catalog an item", "add item"])) {
      return {kind: "add"}
    }
    if (!text.includes("outfit") && this.hasAny(text, ["save it", "save this", "confirm", "looks good"])) {
      return {kind: "save"}
    }
    if (this.hasAny(text, ["cancel", "never mind", "discard it"])) {
      return {kind: "cancel"}
    }
    if (this.hasAny(text, ["what can i say", "help", "voice commands"])) {
      return {kind: "help"}
    }

    if (this.hasAny(text, ["start guided demo", "guided demo", "show me the demo"])) {
      return {kind: "guidedDemo"}
    }
    if (this.hasAny(text, ["reset demo", "reset outfits", "clear all outfits and plans"])) {
      return {kind: "resetDemo"}
    }
    if (this.hasAny(text, ["open wardrobe", "show wardrobe", "show my wardrobe", "open my closet"])) {
      return {kind: "openWardrobe"}
    }
    const wardrobeFilter = text.match(/^(?:filter|search)(?: the| my)? wardrobe (?:for|by) (.+)$/) ??
      text.match(/^show (.+) in (?:the|my) wardrobe$/)
    if (wardrobeFilter) {
      return {kind: "filterWardrobe", query: wardrobeFilter[1].trim()}
    }
    const garmentSelection = text.match(/^(?:select|choose|highlight)(?: the| my)? (.+)$/)
    if (garmentSelection) {
      return {kind: "selectGarment", query: garmentSelection[1].trim()}
    }
    if (this.hasAny(text, ["send this to outfit", "send it to outfit", "add this to outfit", "add it to outfit"])) {
      return {kind: "sendToOutfit"}
    }
    if (this.hasAny(text, ["open saved outfits", "show saved outfits", "my saved outfits"])) {
      return {kind: "openSavedOutfits"}
    }
    const openSaved = text.match(/^(?:open|reopen|load)(?: saved)? outfit (.+)$/)
    if (openSaved && !this.hasAny(text, ["outfit builder", "current outfit"])) {
      return {kind: "openSavedOutfit", name: openSaved[1].trim()}
    }
    const deleteOutfit = text.match(/^(?:delete|remove|forget)(?: saved)? outfit (.+)$/)
    if (deleteOutfit) {
      return {kind: "deleteOutfit", name: deleteOutfit[1].trim()}
    }
    if (this.hasAny(text, ["new outfit", "create an outfit", "create outfit", "start a new outfit"])) {
      return {kind: "newOutfit"}
    }
    if (this.hasAny(text, ["clear outfit", "empty outfit", "remove everything from outfit"])) {
      return {kind: "clearOutfit"}
    }
    const removeFromOutfit = text.match(/^remove (.+) from (?:the |my )?outfit$/)
    if (removeFromOutfit) {
      return {kind: "removeFromOutfit", query: removeFromOutfit[1].trim()}
    }
    const saveOutfit = text.match(/^save (?:this |the )?outfit(?: as (.+))?$/)
    if (saveOutfit) {
      return {kind: "saveOutfit", name: (saveOutfit[1] ?? "My Outfit").trim()}
    }
    const suggestion = text.match(/^(?:suggest|build|make)(?: me)? an? outfit(?: for (.+))?$/)
    if (suggestion) {
      return {kind: "suggestOutfit", query: (suggestion[1] ?? "versatile").trim()}
    }
    const addToOutfit = text.match(/^(add|layer) (.+) (?:to|into|with) (?:the |my )?outfit$/)
    if (addToOutfit) {
      return {kind: "addToOutfit", query: addToOutfit[2].trim(), layer: addToOutfit[1] === "layer"}
    }
    if (this.hasAny(text, ["open outfit", "open outfit builder", "show current outfit", "show my outfit"])) {
      return {kind: "openOutfit"}
    }

    const movePlanned = text.match(new RegExp(`^move ${DAY_PATTERN}(?:s)? outfit to ${DAY_PATTERN}$`))
    if (movePlanned) {
      return {kind: "movePlanned", from: movePlanned[1] as Weekday, to: movePlanned[2] as Weekday}
    }
    const clearPlanned = text.match(new RegExp(`^(?:clear|remove) ${DAY_PATTERN}(?:s)? (?:plan|outfit)$`))
    if (clearPlanned) {
      return {kind: "clearPlanned", day: clearPlanned[1] as Weekday}
    }
    const planCurrent = text.match(new RegExp(`^(?:plan|wear) (?:this|current)(?: outfit)? (?:for|on) ${DAY_PATTERN}$`))
    if (planCurrent) {
      return {kind: "planCurrent", day: planCurrent[1] as Weekday}
    }
    const planNamed = text.match(new RegExp(`^(?:plan|wear) (.+) (?:for|on) ${DAY_PATTERN}$`))
    if (planNamed) {
      return {kind: "planNamed", name: planNamed[1].replace(/ outfit$/, "").trim(), day: planNamed[2] as Weekday}
    }
    const showPlanned = text.match(new RegExp(`^(?:what(?:s| is) planned|show(?: me)? the plan) (?:for )?${DAY_PATTERN}$`))
    if (showPlanned) {
      return {kind: "showPlanned", day: showPlanned[1] as Weekday}
    }
    const openPlanned = text.match(new RegExp(`^(?:open|load) ${DAY_PATTERN}(?:s)? outfit$`))
    if (openPlanned) {
      return {kind: "openPlanned", day: openPlanned[1] as Weekday}
    }
    if (this.hasAny(text, ["open planner", "show weekly planner", "show my week", "weekly plan"])) {
      return {kind: "openPlanner"}
    }

    const zoneCreation = text.match(/^(?:label this|this is)(?: the)? (.+)$/)
    if (zoneCreation) {
      return {kind: "createZone", label: this.cleanZoneLabel(zoneCreation[1])}
    }
    const assignment = text.match(/^(?:store|put|place) (?:this|it)(?: on| in| at)(?: the)? (.+)$/)
    if (assignment) {
      return {kind: "assignZone", label: this.cleanZoneLabel(assignment[1])}
    }
    const category = text.match(/^(?:that is|thats|it is|its)(?: a| an)? (.+)$/)
    if (category) {
      return {kind: "changeCategory", category: category[1].trim()}
    }
    const color = text.match(/^(?:change|set)(?: the)? color to (.+)$/)
    if (color) {
      return {kind: "changeColor", color: color[1].trim()}
    }
    const season = text.match(/^(?:mark|tag)(?: it| this)? as (.+)$/)
    if (season) {
      return {kind: "addSeason", season: season[1].replace(/ season$/, "").trim()}
    }
    const zoneQuery = text.match(/^what is stored (?:on|in|at)(?: the)? (.+)$/)
    if (zoneQuery) {
      return {kind: "zoneContents", label: this.cleanZoneLabel(zoneQuery[1])}
    }
    const search = text.match(/^(?:where is|where are|show me|find)(?: my| the)? (.+)$/)
    if (search) {
      return {kind: "search", query: search[1].trim()}
    }
    return {kind: "unknown", transcript: rawTranscript}
  }

  private hasAny(text: string, phrases: string[]): boolean {
    return phrases.some((phrase) => text === phrase || text.includes(phrase))
  }

  private cleanZoneLabel(label: string): string {
    return label.replace(/^(?:the|closet) /, "").replace(/[.?!]+$/, "").trim()
  }

  private normalize(value: string): string {
    return value.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim()
  }
}
