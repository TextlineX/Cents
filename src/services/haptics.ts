import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

export type HapticStyle = "light" | "medium";

const impactStyles: Record<HapticStyle, ImpactStyle> = {
  light: ImpactStyle.Light,
  medium: ImpactStyle.Medium,
};

export async function triggerHaptic(
  enabled: boolean,
  style: HapticStyle,
): Promise<void> {
  if (!enabled || !Capacitor.isNativePlatform()) {
    return;
  }

  try {
    await Haptics.impact({ style: impactStyles[style] });
  } catch {
    // Haptics are optional and must never interrupt the primary interaction.
  }
}
