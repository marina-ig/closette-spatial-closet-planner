import {ClosetZone, GarmentMetadata} from "./ClosetteTypes"

export const DEMO_ZONES: ClosetZone[] = [
  {
    id: "zone-top-shelf",
    label: "top shelf",
    position: {x: -45, y: 130, z: -180},
    normal: {x: 0, y: 0, z: 1},
    isDemo: true
  },
  {
    id: "zone-left-rail",
    label: "left hanging rail",
    position: {x: -70, y: 90, z: -190},
    normal: {x: 0, y: 0, z: 1},
    isDemo: true
  },
  {
    id: "zone-right-rail",
    label: "right hanging rail",
    position: {x: 65, y: 90, z: -190},
    normal: {x: 0, y: 0, z: 1},
    isDemo: true
  }
]

export const DEMO_GARMENTS: GarmentMetadata[] = [
  {
    id: "demo-black-cardigan",
    displayName: "Black Ribbed Cardigan",
    category: "cardigan",
    primaryColor: "black",
    secondaryColor: "charcoal",
    pattern: "ribbed solid",
    seasonTags: ["autumn", "winter"],
    styleTags: ["classic", "layering"],
    confidence: 0.96,
    source: "demo",
    demoThumbnailKey: "black-cardigan",
    zoneId: "zone-top-shelf",
    createdAt: 1
  },
  {
    id: "demo-cream-blouse",
    displayName: "Cream Silk Blouse",
    category: "blouse",
    primaryColor: "cream",
    secondaryColor: "soft gold",
    pattern: "solid",
    seasonTags: ["spring", "summer"],
    styleTags: ["elegant", "workwear"],
    confidence: 0.94,
    source: "demo",
    demoThumbnailKey: "cream-blouse",
    zoneId: "zone-left-rail",
    createdAt: 2
  },
  {
    id: "demo-rose-coat",
    displayName: "Muted Rose Wool Coat",
    category: "coat",
    primaryColor: "muted rose",
    secondaryColor: "cream",
    pattern: "solid",
    seasonTags: ["autumn", "winter"],
    styleTags: ["romantic", "editorial"],
    confidence: 0.98,
    source: "demo",
    demoThumbnailKey: "rose-coat",
    zoneId: "zone-right-rail",
    createdAt: 3
  },
  {
    id: "demo-black-midi-skirt",
    displayName: "Black Midi Skirt",
    category: "skirt",
    primaryColor: "black",
    secondaryColor: "charcoal",
    pattern: "solid",
    seasonTags: ["spring", "autumn", "winter"],
    styleTags: ["classic", "workwear"],
    confidence: 1,
    source: "demo",
    demoThumbnailKey: "black-midi-skirt",
    zoneId: "zone-left-rail",
    createdAt: 4
  },
  {
    id: "demo-light-wash-jeans",
    displayName: "Light Wash Jeans",
    category: "jeans",
    primaryColor: "light blue",
    secondaryColor: "denim blue",
    pattern: "washed denim",
    seasonTags: ["spring", "summer", "autumn"],
    styleTags: ["casual", "weekend"],
    confidence: 1,
    source: "demo",
    demoThumbnailKey: "light-wash-jeans",
    zoneId: "zone-left-rail",
    createdAt: 5
  },
  {
    id: "demo-cream-trousers",
    displayName: "Cream Tailored Trousers",
    category: "trousers",
    primaryColor: "cream",
    secondaryColor: "ivory",
    pattern: "solid",
    seasonTags: ["spring", "summer", "autumn"],
    styleTags: ["tailored", "workwear"],
    confidence: 1,
    source: "demo",
    demoThumbnailKey: "cream-trousers",
    zoneId: "zone-left-rail",
    createdAt: 6
  },
  {
    id: "demo-black-mary-janes",
    displayName: "Black Mary Janes",
    category: "shoes",
    primaryColor: "black",
    secondaryColor: "gold",
    pattern: "solid",
    seasonTags: ["spring", "summer", "autumn", "winter"],
    styleTags: ["classic", "romantic"],
    confidence: 1,
    source: "demo",
    demoThumbnailKey: "black-mary-janes",
    zoneId: "zone-top-shelf",
    createdAt: 7
  },
  {
    id: "demo-cream-loafers",
    displayName: "Cream Loafers",
    category: "shoes",
    primaryColor: "cream",
    secondaryColor: "tan",
    pattern: "solid",
    seasonTags: ["spring", "summer", "autumn"],
    styleTags: ["preppy", "workwear"],
    confidence: 1,
    source: "demo",
    demoThumbnailKey: "cream-loafers",
    zoneId: "zone-top-shelf",
    createdAt: 8
  },
  {
    id: "demo-soft-pink-dress",
    displayName: "Soft Pink Dress",
    category: "dress",
    primaryColor: "soft pink",
    secondaryColor: "pearl",
    pattern: "solid",
    seasonTags: ["spring", "summer"],
    styleTags: ["romantic", "occasion"],
    confidence: 1,
    source: "demo",
    demoThumbnailKey: "soft-pink-dress",
    zoneId: "zone-right-rail",
    createdAt: 9
  },
  {
    id: "demo-rose-pearl-mini-bag",
    displayName: "Rose Pearl Mini Bag",
    category: "bag",
    primaryColor: "rose",
    secondaryColor: "pearl",
    pattern: "pearl embellished",
    seasonTags: ["spring", "summer", "autumn", "winter"],
    styleTags: ["romantic", "occasion"],
    confidence: 1,
    source: "demo",
    demoThumbnailKey: "rose-pearl-mini-bag",
    zoneId: "zone-top-shelf",
    createdAt: 10
  }
]

export function cloneDemoGarment(index: number): GarmentMetadata {
  const source = DEMO_GARMENTS[index % DEMO_GARMENTS.length]
  return {
    ...source,
    id: `garment-${getTime().toFixed(0)}-${index}`,
    source: "demo",
    createdAt: getTime()
  }
}
