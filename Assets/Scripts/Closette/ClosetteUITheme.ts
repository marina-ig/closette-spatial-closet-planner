export type ClosetteTextRole = "Title" | "Heading" | "Body" | "Caption" | "Button"

const TYPE_SCALE: Record<ClosetteTextRole, {size: number; weight: number}> = {
  Title: {size: 58, weight: 700},
  Heading: {size: 46, weight: 700},
  Body: {size: 37, weight: 500},
  Caption: {size: 32, weight: 500},
  Button: {size: 36, weight: 600}
}

export const CLOSETTE_COLORS = {
  cream: new vec4(1.0, 0.96, 0.89, 1),
  pearl: new vec4(0.98, 0.9, 0.9, 1),
  rose: new vec4(0.83, 0.48, 0.58, 1),
  mutedRose: new vec4(0.67, 0.34, 0.43, 1),
  gold: new vec4(0.86, 0.68, 0.42, 1),
  ink: new vec4(0.18, 0.12, 0.16, 1),
  white: new vec4(1, 1, 1, 1),
  success: new vec4(0.62, 0.88, 0.72, 1),
  warning: new vec4(1.0, 0.76, 0.5, 1)
}

export function styleText(text: Text, role: ClosetteTextRole, font: Font, color: vec4): void {
  const style = TYPE_SCALE[role]
  text.fontSource = font
  text.size = style.size
  text.weight = style.weight
  text.textFill.color = color
  text.depthTest = true
  text.horizontalOverflow = HorizontalOverflow.Wrap
  text.verticalOverflow = VerticalOverflow.Overflow
  text.horizontalAlignment = HorizontalAlignment.Center
  text.verticalAlignment = VerticalAlignment.Center
  text.layoutRect = Rect.create(-0.5, 0.5, -0.5, 0.5)
}
