
import { CreatureDef } from './types';

export const CREATURE_LIMIT = 100;
export const CREATURE_MAX_LEVEL = 100;
export const FOOD_PER_LEVEL = 1000;
export const UNLOCKED_BONUS_DIVISOR = 8; // Multiplier = 1 + (Unlocked / 8)

export const CREATURES: CreatureDef[] = [
  {
    id: 'creature_butterfly',
    name: 'モンシロチョウ',
    emoji: '🦋',
    priceMass: 10,
    foodItemId: 'tomato_harvested',
  },
  {
    id: 'creature_munchkin',
    name: 'マンチカン',
    emoji: '🐈',
    priceMass: 20,
    foodItemId: 'sanma_harvested',
  },
  {
    id: 'creature_phantom',
    name: '幻の生物',
    emoji: '🐉',
    priceMass: 1000,
    foodItemId: 'apple_harvested',
    requiredItemId: 'item_time_machine', // Requires Time-Space Modifier to see
  }
];
