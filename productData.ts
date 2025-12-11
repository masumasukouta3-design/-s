
import { ProductDef } from './types';

// Recipes use the harvested IDs (e.g. 'apple_harvested')
export const PRODUCTS: ProductDef[] = [
  // Company 1 Products
  {
    id: 'prod_apple_pie',
    name: '特製アップルパイ',
    sellPrice: 3000,
    emoji: '🥧',
    ingredients: {
      'apple_harvested': 5,
      'chicken_thigh_harvested': 1, // Using egg logic but using available items
    }
  },
  {
    id: 'prod_veg_stew',
    name: '農家のシチュー',
    sellPrice: 2500,
    emoji: '🍲',
    ingredients: {
      'carrot_harvested': 3,
      'tomato_harvested': 3,
      'chicken_shin_harvested': 1
    }
  },
  // Company 2 Products
  {
    id: 'prod_grilled_fish',
    name: 'サンマの塩焼き定食',
    sellPrice: 4000,
    emoji: '🍱',
    ingredients: {
      'sanma_harvested': 2,
      'carrot_harvested': 1
    }
  },
  {
    id: 'prod_luxury_steak',
    name: '極上ステーキ重',
    sellPrice: 15000,
    emoji: '🥩',
    ingredients: {
      'beef_loin_harvested': 2,
      'unagi_harvested': 1
    }
  }
];
