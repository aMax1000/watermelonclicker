import type { UpgradeConfig } from './types';

/**
 * List of upgrades shown in the left menu.
 * Adding a new entry here automatically adds a new upgrade card when unlocked.
 */
export const UPGRADES: UpgradeConfig[] = [
  {
    id: 'click-coin',
    name: '+1 Coin',
    description: 'Adds +1 coin per click',
    maxLevel: 15,
    baseCost: 10,
    costFormula: 'quadratic',
    effectType: 'clickBonus',
    effectValue: 1,
  },
  {
    id: 'auto-clicker',
    name: 'Autoclicker +1/s',
    description: 'Adds 1 auto click per second',
    maxLevel: 10,
    baseCost: 50,
    costFormula: 'quadratic',
    effectType: 'autoClickPerSec',
    effectValue: 1,
  },
  {
    id: 'minigame-catch',
    name: 'Catch the Watermelon',
    description: 'Unlocks catching minigame',
    maxLevel: 1,
    baseCost: 1000,
    costFormula: 'fixed',
    effectType: 'unlockMinigame',
    effectValue: 1,
    unlocksMinigameId: 'catch',
  },
  {
    id: 'bonus-duration',
    name: 'Bonus Duration',
    description: '+1s minigame bonus duration',
    maxLevel: 15,
    baseCost: 200,
    costFormula: 'quadratic',
    effectType: 'bonusDuration',
    effectValue: 1,
    requires: ['minigame-catch'],
  },
  {
    id: 'minigame-rhythm',
    name: 'Watermelon Rhythm',
    description: 'Unlocks rhythm minigame',
    maxLevel: 1,
    baseCost: 10000,
    costFormula: 'fixed',
    effectType: 'unlockMinigame',
    effectValue: 1,
    unlocksMinigameId: 'rhythm',
  },
  {
    id: 'uniqueness-bonus',
    name: 'Uniqueness Boost',
    description: '+0.1x uniqueness gain per skip',
    maxLevel: 8,
    baseCost: 8000,
    costFormula: 'exponential2',
    effectType: 'uniquenessBonus',
    effectValue: 0.1,
    requires: ['minigame-catch', 'minigame-rhythm'],
  },
];

/** Returns true if all prerequisite upgrades for `upgrade` have been purchased. */
export function isUpgradeUnlocked(
  upgrade: UpgradeConfig,
  levels: Record<string, number>,
): boolean {
  if (!upgrade.requires || upgrade.requires.length === 0) {
    return true;
  }
  return upgrade.requires.every((reqId) => (levels[reqId] ?? 0) >= 1);
}

/** Calculates the cost of purchasing the next level given `currentLevel`. */
export function getUpgradeCost(upgrade: UpgradeConfig, currentLevel: number): number {
  const purchaseIndex = currentLevel + 1;
  switch (upgrade.costFormula) {
    case 'quadratic':
      return upgrade.baseCost * purchaseIndex * purchaseIndex;
    case 'linear':
      return upgrade.baseCost * purchaseIndex;
    case 'exponential2':
      return upgrade.baseCost * Math.pow(2, currentLevel);
    case 'fixed':
      return upgrade.baseCost;
  }
}

/**
 * Calculates the price of the upgrade *after* the current purchasable one,
 * or returns `null` when on the final upgrade (`currentLevel >= maxLevel - 1`).
 */
export function getFollowingUpgradeCost(
  upgrade: UpgradeConfig,
  currentLevel: number,
): number | null {
  if (currentLevel >= upgrade.maxLevel - 1) {
    return null;
  }
  return getUpgradeCost(upgrade, currentLevel + 1);
}
