
import { ItemDef, ItemCategory, ProductDef } from './types';

export const MINE_COLLECTION_TIME_SEC = 3600; // 1 hour
export const MINE_YIELD_COUNT = 20;

// Minerals
export const MINERALS: ItemDef[] = [
  // Rare (10%)
  { id: 'min_diamond', name: 'ダイヤモンド', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 10000, emoji: '💎', seedEmoji: '💎' },
  { id: 'min_gold', name: '金', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 8000, emoji: '🥇', seedEmoji: '🥇' },
  { id: 'min_platinum', name: 'プラチナ', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 9000, emoji: '💍', seedEmoji: '💍' },
  // Common (10%)
  { id: 'min_iron', name: '鉄', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 500, emoji: '🧱', seedEmoji: '🧱' },
  { id: 'min_copper', name: '銅', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 600, emoji: '🥉', seedEmoji: '🥉' },
  { id: 'min_silver', name: '銀', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 1500, emoji: '🥈', seedEmoji: '🥈' },
  { id: 'min_aluminum', name: 'アルミニウム', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 400, emoji: '💿', seedEmoji: '💿' },
  { id: 'min_tin', name: 'スズ', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 450, emoji: '🥫', seedEmoji: '🥫' },
  { id: 'min_sulfur', name: '硫黄', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 300, emoji: '🌋', seedEmoji: '🌋' },
  { id: 'min_brass', name: '真鍮', category: ItemCategory.MINERAL, buyPrice: 0, baseSellPrice: 550, emoji: '🎷', seedEmoji: '🎷' },
];

// Weapons (Using ProductDef structure for recipes)
export const WEAPONS: ProductDef[] = [
  {
    id: 'weapon_musket',
    name: 'マスケット銃',
    sellPrice: 12000,
    emoji: '🔫',
    ingredients: {
      'min_iron': 1,
      'min_copper': 1,
      'min_aluminum': 1,
      'min_tin': 1,
      'min_sulfur': 1,
      'min_brass': 1
    }
  },
  {
    id: 'weapon_charlemagne',
    name: 'カール大帝の剣',
    sellPrice: 150000,
    emoji: '⚔️',
    ingredients: {
      'min_diamond': 2,
      'min_gold': 2,
      'min_platinum': 2
    }
  }
];
