
export type CurrencyType = 'ナム';

export interface Wallet {
  type: CurrencyType;
  amount: number;
}

export enum FacilityType {
  FIELD = 'FIELD',
  CENTER_PIVOT = 'CENTER_PIVOT',
  SHIP = 'SHIP',
  LARGE_SHIP = 'LARGE_SHIP',
  RANCH = 'RANCH',
  FEEDLOT = 'FEEDLOT',
}

export enum ItemCategory {
  CROP = 'CROP',
  FISH = 'FISH',
  LIVESTOCK = 'LIVESTOCK',
  PRODUCT = 'PRODUCT',
  CITIZEN = 'CITIZEN',
  MINERAL = 'MINERAL',
  WEAPON = 'WEAPON',
  SPECIALTY = 'SPECIALTY',
  BOND = 'BOND',
  TREASURE = 'TREASURE',
  GMO = 'GMO',
  MACHINE = 'MACHINE',
}

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  buyPrice: number; // Price for 1 seed/baby. For Products/Citizens, this might be 0 or N/A
  baseSellPrice: number; // Price for 1 harvested item/product
  emoji: string;
  seedEmoji: string;
}

export interface ItemStats {
  taste: number; // 1-5
  longevity: number; // 1-5
  looks: number; // 1-5
}

export interface FacilityDef {
  type: FacilityType;
  name: string;
  category: ItemCategory;
  baseCapacity: number; // 10 or 100
  buyPrice: number;
  emoji: string;
  allowedItems: string[]; // ItemDef IDs
  maxLimit: number;
}

export interface FacilityInstance {
  id: string;
  type: FacilityType;
  level: number;
  status: 'IDLE' | 'GROWING' | 'READY';
  plantedItemId: string | null;
  plantedAt: number | null; // Timestamp
  growthDuration: number; // Seconds required
  currentProgress: number; // Seconds passed
}

export type Inventory = Record<string, number>; // ItemID -> Count

// --- New Types for Tenant & Company ---

export interface ProductDef {
  id: string;
  name: string;
  sellPrice: number;
  ingredients: Record<string, number>; // ItemID (harvested) -> Count
  emoji: string;
}

export interface CompanyDef {
  id: string;
  name: string;
  buyPrice: number;
  description: string;
  isMultiBuy: boolean; // Can buy multiple instances
  productIds: string[];
  baseMarketCap: number;
  emoji: string;
}

export interface CompanyInstance {
  instanceId: string;
  defId: string;
  name: string; // e.g. "Pixel Foods #1"
  assignedTenantId: string | null;
  maxProducedAtOnce: number; // Record for products made in one go
  assignedCitizens: number;
}

export interface TenantInstance {
  id: string;
  name: string;
  assignedCompanyIds: string[]; // Max 5
  assignedCitizens: number;
  profitCollectionStartTime: number | null;
  profitProgress: number; // Seconds
}

// --- Country Types ---

export interface CountryDef {
  id: string;
  name: string;
  emoji: string;
  specialtyId: string;
  bondId: string;
  requiredWeaponId: string;
  requiredWeaponCount: number;
  rewardCitizens: number;
  prerequisites: string[]; // Country IDs required to conquer this one
}

export interface CountryInstance {
  defId: string;
  isConquered: boolean;
  ranks: {
    military: number;
    economic: number;
    political: number;
  };
  status: 'IDLE' | 'PRODUCING' | 'READY';
  productionStartTime: number | null;
  productionProgress: number;
}

// --- Nationalism Types ---

export enum TraitCategory {
  IDEOLOGY = '思想と政治',
  LEADER = '指導者',
  HERO = '英雄',
  AGRICULTURE = '農業力',
  INDUSTRY = '工業力',
  TERRAIN = '地形',
  ENTERTAINMENT = '娯楽',
}

export enum NationBonusType {
  REDUCE_COUNTRY_TIME = 'REDUCE_COUNTRY_TIME',
  REDUCE_CROP_TIME = 'REDUCE_CROP_TIME',
  INCREASE_SELL_PRICE = 'INCREASE_SELL_PRICE',
  REDUCE_MINE_TIME = 'REDUCE_MINE_TIME',
  INCREASE_FRAGMENT_RATE = 'INCREASE_FRAGMENT_RATE',
  REDUCE_RUIN_TIME = 'REDUCE_RUIN_TIME',
}

export interface NationTraitDef {
  name: string;
  bonusType: NationBonusType;
}

export interface NationInstance {
  id: string;
  name: string;
  isLocked: boolean; // Confirmed and immutable
  traits: Record<TraitCategory, string>; // Category -> Trait Name
}

// --- Skill Types ---

export enum SkillCategory {
  CROP_SPEED = 'CROP_SPEED',
  MINE_SPEED = 'MINE_SPEED',
  SELL_PRICE = 'SELL_PRICE',
  FRAGMENT_RATE = 'FRAGMENT_RATE',
  RECRUIT_SPEED = 'RECRUIT_SPEED',
  TENANT_SPEED = 'TENANT_SPEED',
}

// --- Recruitment Types ---

export interface RecruitmentState {
  lastRecruitTime: number | null; // Timestamp
  levelCount: number; // Item: Increase Citizens obtained
  levelSpeed: number; // Item: Reduce Recruitment Time
}

// --- Treasure Types ---

export interface TreasureDef {
  id: string;
  name: string;
  emoji: string;
  priceNam: number;
  priceMass: number;
  description: string;
}

// --- Creature Types ---

export interface CreatureDef {
  id: string;
  name: string;
  emoji: string;
  priceMass: number;
  foodItemId: string; // The ID of the item it eats (e.g. 'tomato_harvested')
  requiredItemId?: string; // Optional: ID of item required to unlock visibility
}

export interface CreatureInstance {
  id: string;
  defId: string;
  level: number;
  currentExp: number; // Current food fed towards next level
  isUnlocked: boolean; // True when level 100 reached
}

// --- GMO Types ---

export interface GMODef extends ItemDef {
  generation: number;
  parentAId: string;
  parentBId: string;
  compatibleCategory: ItemCategory; // Inherits from parent to know where to plant
}

export enum Tab {
  FARM = 'FARM',
  WAREHOUSE = 'WAREHOUSE',
  MARKET = 'MARKET',
  LAB = 'LAB',
  GMO = 'GMO',
  RUINS = 'RUINS',
  TENANT = 'TENANT',
  COMPANY = 'COMPANY',
  MINE = 'MINE',
  COUNTRY = 'COUNTRY',
  NATIONALISM = 'NATIONALISM',
  RECRUIT = 'RECRUIT',
  CLICKER = 'CLICKER',
  TREASURE = 'TREASURE',
  CREATURE = 'CREATURE',
  ENCYCLOPEDIA = 'ENCYCLOPEDIA',
  SYSTEM = 'SYSTEM',
  RECORD = 'RECORD',
}