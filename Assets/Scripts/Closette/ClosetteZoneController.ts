import {ClosetZone} from "./ClosetteTypes"

export class ClosetteZoneController {
  private readonly worldQuery = require("LensStudio:WorldQueryModule") as WorldQueryModule
  private readonly session: HitTestSession
  private readonly baseScale: vec3
  private pulseTime = 0
  private activeUntil = 0

  constructor(
    private readonly head: Transform,
    private readonly highlight: SceneObject
  ) {
    const options = HitTestSessionOptions.create()
    options.filter = true
    this.session = this.worldQuery.createHitTestSessionWithOptions(options)
    this.session.start()
    this.baseScale = this.highlight.getTransform().getLocalScale()
    this.highlight.enabled = false
  }

  createZone(label: string): Promise<ClosetZone> {
    return new Promise((resolve, reject) => {
      const start = this.head.getWorldPosition()
      const end = start.add(this.head.forward.uniformScale(500))
      this.session.hitTest(start, end, (hit) => {
        if (!hit) {
          reject(new Error("No closet surface was found in the center of view."))
          return
        }
        const zone: ClosetZone = {
          id: `zone-${getTime().toFixed(0)}`,
          label,
          position: {x: hit.position.x, y: hit.position.y, z: hit.position.z},
          normal: {x: hit.normal.x, y: hit.normal.y, z: hit.normal.z}
        }
        this.show(zone, 4)
        resolve(zone)
      })
    })
  }

  show(zone: ClosetZone, seconds = 6): void {
    this.highlight.getTransform().setWorldPosition(new vec3(zone.position.x, zone.position.y, zone.position.z))
    this.highlight.enabled = true
    this.activeUntil = getTime() + seconds
    this.pulseTime = 0
    print(`[Closette][Zone] Highlighting ${zone.label}.`)
  }

  update(deltaTime: number): void {
    if (!this.highlight.enabled) {
      return
    }
    if (getTime() > this.activeUntil) {
      this.highlight.enabled = false
      return
    }
    this.pulseTime += deltaTime
    const scale = 1 + Math.sin(this.pulseTime * 4) * 0.12
    this.highlight
      .getTransform()
      .setLocalScale(new vec3(this.baseScale.x * scale, this.baseScale.y * scale, this.baseScale.z * scale))
  }

  stop(): void {
    this.session.stop()
  }
}
