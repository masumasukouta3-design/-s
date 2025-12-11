
import { FacilityDef, FacilityType, ItemCategory, ItemDef } from './types';

export const BASE_GROWTH_TIME_SEC = 3600; // 1 hour
export const LEVEL_TIME_REDUCTION_PERCENT = 0.05; // 5% faster per level
export const MAX_LEVEL = 10;
export const MAX_FACILITY_COUNT = 200;

export const ITEMS: ItemDef[] = [
  // Crops
  { id: 'apple', name: 'りんご', category: ItemCategory.CROP, buyPrice: 100, baseSellPrice: 500, emoji: '🍎', seedEmoji: '🌱' },
  { id: 'tomato', name: 'トマト', category: ItemCategory.CROP, buyPrice: 80, baseSellPrice: 400, emoji: '🍅', seedEmoji: '🌱' },
  { id: 'carrot', name: 'にんじん', category: ItemCategory.CROP, buyPrice: 50, baseSellPrice: 250, emoji: '🥕', seedEmoji: '🌱' },
  // Fish
  { id: 'sanma', name: 'サンマ', category: ItemCategory.FISH, buyPrice: 150, baseSellPrice: 700, emoji: '🐟', seedEmoji: '🥚' },
  { id: 'buri', name: 'ブリ', category: ItemCategory.FISH, buyPrice: 300, baseSellPrice: 1500, emoji: '🐟', seedEmoji: '🥚' },
  { id: 'unagi', name: 'うなぎ', category: ItemCategory.FISH, buyPrice: 500, baseSellPrice: 3000, emoji: '🐉', seedEmoji: '🥚' },
  // Livestock
  { id: 'chicken_thigh', name: '鶏(もも)', category: ItemCategory.LIVESTOCK, buyPrice: 200, baseSellPrice: 800, emoji: '🍗', seedEmoji: '🐥' },
  { id: 'chicken_shin', name: '鶏(すね)', category: ItemCategory.LIVESTOCK, buyPrice: 180, baseSellPrice: 750, emoji: '🍗', seedEmoji: '🐥' },
  { id: 'beef_loin', name: '牛(ロース)', category: ItemCategory.LIVESTOCK, buyPrice: 1000, baseSellPrice: 5000, emoji: '🥩', seedEmoji: 'calf' },
  // Special
  { id: 'item_time_machine', name: '時空変更機', category: ItemCategory.MACHINE, buyPrice: 100000000000000000, baseSellPrice: 0, emoji: '🕰️', seedEmoji: '⚙️' },
];

export const FACILITIES: FacilityDef[] = [
  {
    type: FacilityType.FIELD,
    name: '畑',
    category: ItemCategory.CROP,
    baseCapacity: 10,
    buyPrice: 10000,
    emoji: '🏞️',
    allowedItems: ['apple', 'tomato', 'carrot'],
    maxLimit: 200,
  },
  {
    type: FacilityType.CENTER_PIVOT,
    name: 'センターピボット',
    category: ItemCategory.CROP,
    baseCapacity: 100,
    buyPrice: 500000,
    emoji: '🚜',
    allowedItems: ['apple', 'tomato', 'carrot'],
    maxLimit: 200,
  },
  {
    type: FacilityType.SHIP,
    name: '船',
    category: ItemCategory.FISH,
    baseCapacity: 10,
    buyPrice: 20000,
    emoji: '⛵',
    allowedItems: ['sanma', 'buri', 'unagi'],
    maxLimit: 200,
  },
  {
    type: FacilityType.LARGE_SHIP,
    name: '大型漁船',
    category: ItemCategory.FISH,
    baseCapacity: 100,
    buyPrice: 1000000,
    emoji: '🛳️',
    allowedItems: ['sanma', 'buri', 'unagi'],
    maxLimit: 200,
  },
  {
    type: FacilityType.RANCH,
    name: '牧場',
    category: ItemCategory.LIVESTOCK,
    baseCapacity: 10,
    buyPrice: 15000,
    emoji: '🏡',
    allowedItems: ['chicken_thigh', 'chicken_shin', 'beef_loin'],
    maxLimit: 200,
  },
  {
    type: FacilityType.FEEDLOT,
    name: 'フィードロット',
    category: ItemCategory.LIVESTOCK,
    baseCapacity: 100,
    buyPrice: 800000,
    emoji: '🏭',
    allowedItems: ['chicken_thigh', 'chicken_shin', 'beef_loin'],
    maxLimit: 200,
  },
];
