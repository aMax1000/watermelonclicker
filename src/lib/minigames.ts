import type { MinigameConfig, MinigameId } from './types';

/** Registry of all minigames in the game. */
export const MINIGAMES: MinigameConfig[] = [
  {
    id: 'catch',
    name: 'Catch the Watermelon',
    unlockUpgradeId: 'minigame-catch',
    aspectRatio: '9 / 16',
  },
  {
    id: 'rhythm',
    name: 'Watermelon Rhythm',
    unlockUpgradeId: 'minigame-rhythm',
    aspectRatio: '9 / 16',
  },
];

export function getMinigameById(id: MinigameId): MinigameConfig {
  return MINIGAMES.find((game) => game.id === id) ?? MINIGAMES[0];
}
