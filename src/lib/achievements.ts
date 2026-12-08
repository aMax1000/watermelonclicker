import type { AchievementConfig } from './types';

export const YELLOW_SKIN_COIN_GOAL = 50000;
export const MINIGAME_SURVIVAL_GOAL_SEC = 30;

/** Ordered list of achievements and their unlocked watermelon skins. */
export const ACHIEVEMENTS: AchievementConfig[] = [
  {
    id: 'classic',
    skinId: 'classic',
    title: 'Classic Watermelon',
    description: 'Default watermelon skin',
  },
  {
    id: 'yellow',
    skinId: 'yellow',
    title: 'Yellow Watermelon',
    description: 'Accumulate 50,000 coins',
  },
  {
    id: 'grass',
    skinId: 'grass',
    title: 'Watermelon in Grass',
    description: 'Survive 30s in Catch the Watermelon',
  },
  {
    id: 'music',
    skinId: 'music',
    title: 'Musical Watermelon',
    description: 'Survive 30s in Watermelon Rhythm',
  },
];

export function getAchievementById(id: string): AchievementConfig | undefined {
  return ACHIEVEMENTS.find((item) => item.id === id);
}
