export type TranscriptHandler = (text: string, isFinal: boolean) => void
export type VoiceErrorHandler = (message: string) => void

export class ClosetteVoiceController {
  private readonly asr = require("LensStudio:AsrModule") as AsrModule
  private running = false

  constructor(
    private readonly onTranscript: TranscriptHandler,
    private readonly onError: VoiceErrorHandler
  ) {}

  start(): void {
    if (this.running) {
      return
    }
    const options = AsrModule.AsrTranscriptionOptions.create()
    options.mode = AsrModule.AsrMode.HighAccuracy
    options.silenceUntilTerminationMs = 900
    options.onTranscriptionUpdateEvent.add((event) => {
      const text = event.text.trim()
      if (text) {
        this.onTranscript(text, event.isFinal)
      }
    })
    options.onTranscriptionErrorEvent.add((status) => {
      this.running = false
      this.onError(`Speech recognition unavailable (${status}). Demo controls remain available.`)
    })
    this.asr.startTranscribing(options)
    this.running = true
    print("[Closette][Voice] ASR command session started; transcripts are not persisted.")
  }

  async stop(): Promise<void> {
    if (!this.running) {
      return
    }
    this.running = false
    try {
      await this.asr.stopTranscribing()
    } catch (error) {
      print(`[Closette][Voice] ASR stop warning: ${error}`)
    }
  }

  get isRunning(): boolean {
    return this.running
  }
}
