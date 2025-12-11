
import { CompanyDef, ItemDef, ItemCategory } from './types';

export const CITIZEN_ITEM_ID = 'item_citizen';

export const CITIZEN_DEF: ItemDef = {
  id: CITIZEN_ITEM_ID,
  name: '国民',
  category: ItemCategory.CITIZEN,
  buyPrice: 0, // Not bought in market normally
  baseSellPrice: 0,
  emoji: '🧑‍🌾',
  seedEmoji: '👶'
};

export const COMPANIES: CompanyDef[] = [
  {
    id: 'comp_food_factory',
    name: 'ピクセル食品加工',
    buyPrice: 2000000,
    description: '新鮮な食材を加工して付加価値を高める食品工場。',
    isMultiBuy: true,
    productIds: ['prod_apple_pie', 'prod_veg_stew'],
    baseMarketCap: 5000000,
    emoji: '🏭'
  },
  {
    id: 'comp_ocean_grill',
    name: 'オーシャングリル',
    buyPrice: 5000000,
    description: '高級海鮮料理を提供するレストランチェーン。',
    isMultiBuy: true,
    productIds: ['prod_grilled_fish', 'prod_luxury_steak'],
    baseMarketCap: 12000000,
    emoji: '🍽️'
  }
];

// Calculation Logic Helpers
export const MARKET_CAP_PER_MAX_PROD = 10000; // +10,000 NAM per 1 unit of max record
export const MARKET_CAP_PER_CITIZEN = 500000; // +500,000 NAM per citizen assigned to company
