
import { CountryDef, ItemDef, ItemCategory } from './types';

export const COUNTRY_PRODUCTION_TIME_SEC = 3600; // 1 hour
export const BASE_BOND_YIELD = 20;

export const SPECIALTIES: ItemDef[] = [
  { id: 'spec_taco', name: 'タコベルのタコス', category: ItemCategory.SPECIALTY, buyPrice: 0, baseSellPrice: 5000, emoji: '🌮', seedEmoji: '🌮' },
  { id: 'spec_maple', name: 'カナダ産メープル', category: ItemCategory.SPECIALTY, buyPrice: 0, baseSellPrice: 6000, emoji: '🍁', seedEmoji: '🍁' },
  { id: 'spec_vodka', name: 'プーチン愛飲ウォッカ', category: ItemCategory.SPECIALTY, buyPrice: 0, baseSellPrice: 8000, emoji: '🥃', seedEmoji: '🥃' },
  { id: 'spec_shumai', name: '崎陽軒焼売弁当', category: ItemCategory.SPECIALTY, buyPrice: 0, baseSellPrice: 10000, emoji: '🍱', seedEmoji: '🍱' },
];

export const BONDS: ItemDef[] = [
  { id: 'bond_usa', name: '米国債', category: ItemCategory.BOND, buyPrice: 0, baseSellPrice: 1000, emoji: '📜', seedEmoji: '🇺🇸' },
  { id: 'bond_can', name: 'カナダ国債', category: ItemCategory.BOND, buyPrice: 0, baseSellPrice: 1000, emoji: '📜', seedEmoji: '🇨🇦' },
  { id: 'bond_rus', name: 'ロシア国債', category: ItemCategory.BOND, buyPrice: 0, baseSellPrice: 1000, emoji: '📜', seedEmoji: '🇷🇺' },
  { id: 'bond_jpn', name: '日本国債', category: ItemCategory.BOND, buyPrice: 0, baseSellPrice: 1000, emoji: '📜', seedEmoji: '🇯🇵' },
];

export const COUNTRIES: CountryDef[] = [
  {
    id: 'country_usa',
    name: 'アメリカ',
    emoji: '🇺🇸',
    specialtyId: 'spec_taco',
    bondId: 'bond_usa',
    requiredWeaponId: 'weapon_musket',
    requiredWeaponCount: 1,
    rewardCitizens: 100,
    prerequisites: []
  },
  {
    id: 'country_can',
    name: 'カナダ',
    emoji: '🇨🇦',
    specialtyId: 'spec_maple',
    bondId: 'bond_can',
    requiredWeaponId: 'weapon_musket',
    requiredWeaponCount: 5,
    rewardCitizens: 150,
    prerequisites: ['country_usa']
  },
  {
    id: 'country_rus',
    name: 'ロシア',
    emoji: '🇷🇺',
    specialtyId: 'spec_vodka',
    bondId: 'bond_rus',
    requiredWeaponId: 'weapon_charlemagne',
    requiredWeaponCount: 1,
    rewardCitizens: 300,
    prerequisites: ['country_can']
  },
  {
    id: 'country_jpn',
    name: '日本',
    emoji: '🇯🇵',
    specialtyId: 'spec_shumai',
    bondId: 'bond_jpn',
    requiredWeaponId: 'weapon_charlemagne',
    requiredWeaponCount: 2,
    rewardCitizens: 500,
    prerequisites: ['country_rus'] // Simplified linear tree for now
  }
];

// Logic Helpers

export const getUpgradeCost = (currentLevel: number) => {
  // Level 1 -> 2 costs 20 bonds?
  // Prompt: "Level up -> increase bond cost". 
  // Let's say cost = currentLevel * 10
  return currentLevel * 10; 
};

export const calculateYield = (ranks: { military: number, economic: number, political: number }) => {
  const totalRank = ranks.military + ranks.economic + ranks.political;
  // Prompt: "Level up -> drastically increase yield"
  // Base: 1 Specialty, 20 Bonds
  const multiplier = 1 + (totalRank * 0.2); // Each level adds 20%
  
  return {
    specialtyCount: Math.floor(1 * multiplier) || 1,
    bondCount: Math.floor(BASE_BOND_YIELD * multiplier)
  };
};

export const canConquer = (countryId: string, conqueredList: string[]) => {
    const def = COUNTRIES.find(c => c.id === countryId);
    if (!def) return false;
    if (def.prerequisites.length === 0) return true;
    return def.prerequisites.every(pre => conqueredList.includes(pre));
};
