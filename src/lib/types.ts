/** Effect applied per owned level of an upgrade. */
export type UpgradeEffectType =
  | 'clickBonus'
  | 'autoClickPerSec'
  | 'unlockMinigame'
  | 'bonusDuration'
  | 'uniquenessBonus';

/** Cost scaling curve for an upgrade. */
export type CostFormula = 'quadratic' | 'fixed' | 'linear' | 'exponential2';

/** Identifier for unlockable minigames. */
export type MinigameId = 'catch' | 'rhythm';

/** Static configuration for an upgrade card in the shop menu. */
export interface UpgradeConfig {
  id: string;
  name: string;
  description?: string;
  maxLevel: number;
  baseCost: number;
  costFormula: CostFormula;
  effectType: UpgradeEffectType;
  effectValue: number;
  /** Upgrade IDs that must have level >= 1 before this upgrade becomes visible. */
  requires?: string[];
  unlocksMinigameId?: MinigameId;
}

/** Static metadata for a minigame. */
export interface MinigameConfig {
  id: MinigameId;
  name: string;
  unlockUpgradeId: string;
  aspectRatio: string;
}

/** Temporary multiplier bonus earned from a minigame. */
export interface ActiveBonus {
  id: number;
  minigameId: MinigameId;
  name: string;
  multiplier: number;
  remainingSec: number;
  totalSec: number;
}

/** Bottom-right toast notification for a rolled minigame. */
export interface PendingMinigameSpawn {
  minigameId: MinigameId;
  name: string;
  remainingSec: number;
  totalSec: number;
}

/** Skin definition for the clickable watermelon. */
export interface WatermelonSkin {
  id: string;
  name: string;
  src: string;
  /** Whether to apply circular masking (useful for square JPG images). */
  circular?: boolean;
  /** Whether to overlay grass texture across the bottom portion of the watermelon. */
  overlayGrass?: boolean;
}

/** Static achievement metadata paired with its reward skin. */
export interface AchievementConfig {
  id: string;
  skinId: string;
  title: string;
  description: string;
}

/** Top-of-screen toast notification shown when an achievement is unlocked. */
export interface AchievementToastItem {
  id: number;
  achievement: AchievementConfig;
  skin: WatermelonSkin;
}

/** Floating coin popup spawned on manual clicks. */
export interface FloatingPopup {
  id: number;
  amount: number;
  xOffset: number;
  yOffset: number;
}
