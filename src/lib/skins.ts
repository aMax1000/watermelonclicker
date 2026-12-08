import defaultWatermelonImg from '../assets/watermelon.jpg';
import musicWatermelonImg from '../assets/watermelon-music.png';
import yellowWatermelonImg from '../assets/watermelon-yellow.png';
import type { WatermelonSkin } from './types';

export const DEFAULT_SKIN_ID = 'classic';

/** Registry of available watermelon skins. New skins can be registered here or at runtime. */
export const SKINS: WatermelonSkin[] = [
  {
    id: DEFAULT_SKIN_ID,
    name: 'Classic Watermelon',
    src: defaultWatermelonImg,
    circular: true,
  },
  {
    id: 'yellow',
    name: 'Yellow Watermelon',
    src: yellowWatermelonImg,
    circular: false,
  },
  {
    id: 'grass',
    name: 'Watermelon in Grass',
    src: defaultWatermelonImg,
    circular: true,
    overlayGrass: true,
  },
  {
    id: 'music',
    name: 'Musical Watermelon',
    src: musicWatermelonImg,
    circular: false,
  },
];

/** Registers a new skin or updates an existing one with the same id. */
export function registerSkin(skin: WatermelonSkin): void {
  const index = SKINS.findIndex((item) => item.id === skin.id);
  if (index >= 0) {
    SKINS[index] = skin;
  } else {
    SKINS.push(skin);
  }
}

/** Finds a skin by id, falling back to the default classic skin. */
export function getSkinById(id: string): WatermelonSkin {
  return SKINS.find((skin) => skin.id === id) ?? SKINS[0];
}
