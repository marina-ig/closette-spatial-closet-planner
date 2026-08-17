import {Gemini} from "RemoteServiceGateway.lspkg/HostedExternal/Gemini"
import {GeminiTypes} from "RemoteServiceGateway.lspkg/HostedExternal/GoogleGenAITypes"
import {cloneDemoGarment} from "./ClosetteDemoData"
import {GarmentMetadata, RecognitionResult} from "./ClosetteTypes"

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    displayName: {type: "STRING"},
    category: {type: "STRING"},
    primaryColor: {type: "STRING"},
    secondaryColor: {type: "STRING"},
    pattern: {type: "STRING"},
    seasonTags: {type: "ARRAY", items: {type: "STRING"}},
    styleTags: {type: "ARRAY", items: {type: "STRING"}},
    confidence: {type: "NUMBER"}
  },
  required: [
    "displayName",
    "category",
    "primaryColor",
    "secondaryColor",
    "pattern",
    "seasonTags",
    "styleTags",
    "confidence"
  ]
}

export class ClosetteRecognitionService {
  private demoIndex = 0

  async recognizeLive(texture: Texture, encodedJpeg: string): Promise<RecognitionResult> {
    const request: GeminiTypes.Models.GenerateContentRequest = {
      model: "gemini-2.5-flash",
      type: "generateContent",
      body: {
        systemInstruction: {
          role: "model",
          parts: [
            {
              text:
                "You are Closette, a precise clothing cataloguer. Analyze only the centered garment. Return conservative structured metadata. Use lowercase season tags and a confidence from 0 to 1."
            }
          ]
        },
        contents: [
          {
            role: "user",
            parts: [
              {text: "Catalog the garment centered in this SPECS camera still."},
              {inlineData: {mimeType: "image/jpeg", data: encodedJpeg}}
            ]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.15
        }
      }
    }
    const response = await Gemini.models(request)
    const responseText = response.candidates?.[0]?.content?.parts?.[0]?.text
    if (!responseText) {
      throw new Error("Gemini returned no clothing metadata.")
    }
    const parsed = JSON.parse(responseText.replace(/^```json\s*|\s*```$/g, "")) as Partial<GarmentMetadata>
    const metadata = this.validate(parsed)
    print(`[Closette][AI] Recognized ${metadata.displayName} at ${metadata.confidence.toFixed(2)} confidence.`)
    return {metadata, thumbnail: texture, source: "live"}
  }

  recognizeDemo(): RecognitionResult {
    const garment = cloneDemoGarment(this.demoIndex++)
    const {id: _id, createdAt: _createdAt, source: _source, zoneId: _zoneId, ...metadata} = garment
    print(`[Closette][Demo] Mock recognizer selected ${metadata.displayName}.`)
    return {metadata, thumbnail: null, source: "demo"}
  }

  private validate(value: Partial<GarmentMetadata>): Omit<GarmentMetadata, "id" | "createdAt" | "source"> {
    const required = [value.displayName, value.category, value.primaryColor, value.pattern]
    if (required.some((item) => !item || !String(item).trim())) {
      throw new Error("AI metadata was incomplete.")
    }
    return {
      displayName: String(value.displayName),
      category: String(value.category),
      primaryColor: String(value.primaryColor),
      secondaryColor: String(value.secondaryColor ?? "none"),
      pattern: String(value.pattern),
      seasonTags: Array.isArray(value.seasonTags) ? value.seasonTags.map(String) : [],
      styleTags: Array.isArray(value.styleTags) ? value.styleTags.map(String) : [],
      confidence: Math.max(0, Math.min(1, Number(value.confidence ?? 0)))
    }
  }
}
