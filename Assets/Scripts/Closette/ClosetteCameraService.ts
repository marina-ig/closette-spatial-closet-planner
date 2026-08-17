export class ClosetteCameraService {
  private readonly cameraModule = require("LensStudio:CameraModule") as CameraModule

  async captureGarment(): Promise<Texture> {
    const request = CameraModule.createImageRequest()
    const frame = await this.cameraModule.requestImage(request)
    if (!frame || !frame.texture) {
      throw new Error("The SPECS camera returned no still image.")
    }
    print("[Closette][Camera] Captured one still frame; unrelated frames are not retained.")
    return frame.texture
  }

  encodeForAI(texture: Texture): Promise<string> {
    return this.encode(texture, CompressionQuality.IntermediateQuality, EncodingType.Jpg)
  }

  encodeForStorage(texture: Texture): Promise<string> {
    return this.encode(texture, CompressionQuality.MaximumCompression, EncodingType.Jpg)
  }

  decodeStoredThumbnail(value: string): Promise<Texture> {
    return new Promise((resolve, reject) => {
      Base64.decodeTextureAsync(value, resolve, () => reject(new Error("Stored garment thumbnail could not be decoded.")))
    })
  }

  private encode(texture: Texture, quality: CompressionQuality, type: EncodingType): Promise<string> {
    return new Promise((resolve, reject) => {
      Base64.encodeTextureAsync(texture, resolve, () => reject(new Error("Garment image could not be encoded.")), quality, type)
    })
  }
}
