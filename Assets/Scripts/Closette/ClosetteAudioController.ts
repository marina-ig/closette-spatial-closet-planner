import {OpenAI} from "RemoteServiceGateway.lspkg/HostedExternal/OpenAI"

export class ClosetteAudioController {
  private readonly feedbackPlayer: AudioComponent
  private readonly voicePlayer: AudioComponent

  constructor(
    host: SceneObject,
    private readonly countdownTick: AudioTrackAsset,
    private readonly captureSound: AudioTrackAsset,
    private readonly successSound: AudioTrackAsset,
    private readonly errorSound: AudioTrackAsset
  ) {
    this.feedbackPlayer = host.createComponent("AudioComponent")
    this.feedbackPlayer.playbackMode = Audio.PlaybackMode.LowLatency
    this.feedbackPlayer.volume = 0.7
    this.voicePlayer = host.createComponent("AudioComponent")
    this.voicePlayer.playbackMode = Audio.PlaybackMode.LowPower
    this.voicePlayer.volume = 0.9
  }

  tick(): void {
    this.playFeedback(this.countdownTick)
  }

  capture(): void {
    this.playFeedback(this.captureSound)
  }

  success(): void {
    this.playFeedback(this.successSound)
  }

  error(): void {
    this.playFeedback(this.errorSound)
  }

  async speak(message: string): Promise<void> {
    try {
      const track = await OpenAI.speech({
        model: "gpt-4o-mini-tts",
        input: message,
        voice: "coral",
        instructions: "Warm, concise, elegant closet assistant. Speak clearly and naturally."
      })
      this.voicePlayer.audioTrack = track
      this.voicePlayer.play(1)
    } catch (error) {
      print(`[Closette][Audio] TTS unavailable; caption remains visible: ${error}`)
    }
  }

  private playFeedback(track: AudioTrackAsset): void {
    if (this.feedbackPlayer.isPlaying()) {
      this.feedbackPlayer.stop(false)
    }
    this.feedbackPlayer.audioTrack = track
    this.feedbackPlayer.play(1)
  }
}
