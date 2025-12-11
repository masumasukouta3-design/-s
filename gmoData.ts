
import { ItemDef, GMODef, ItemCategory } from './types';

export const GMO_BASE_COST = 10000;
export const GMO_MAX_GENERATION = 10;
export const GMO_MAX_SLOTS = 100;

/**
 * Calculates the required number of items for synthesis based on generation.
 * Gen 1 (making Gen 1 from Gen 0): 10,000
 * Gen 2 (making Gen 2 from Gen 1): 20,000
 * Gen N: 10,000 * (2 ^ (N-1))
 */
export const getRequiredIngredientsCount = (targetGeneration: number): number => {
  return GMO_BASE_COST * Math.pow(2, targetGeneration - 1);
};

export const getGMOName = (itemA: ItemDef, itemB: ItemDef, targetGeneration: number): string => {
  const charsCount = targetGeneration;
  const partA = itemA.name.slice(0, charsCount);
  const partB = itemB.name.slice(0, charsCount);
  return `${partA}${partB}`;
};

export const createGMO = (
  id: string,
  itemA: ItemDef | GMODef,
  itemB: ItemDef | GMODef
): GMODef => {
  const genA = 'generation' in itemA ? (itemA as GMODef).generation : 0;
  const genB = 'generation' in itemB ? (itemB as GMODef).generation : 0;
  const newGeneration = Math.max(genA, genB) + 1;

  // Inherit category from Parent A for planting logic (e.g. if A is Fish, grows in Ship)
  const compatibleCategory = itemA.category === ItemCategory.GMO 
    ? (itemA as GMODef).compatibleCategory 
    : itemA.category;

  const buyPrice = (itemA.buyPrice + itemB.buyPrice) * 2;
  const sellPrice = (itemA.baseSellPrice + itemB.baseSellPrice) * 10;

  return {
    id: id,
    name: getGMOName(itemA, itemB, newGeneration),
    category: ItemCategory.GMO,
    buyPrice: buyPrice,
    baseSellPrice: sellPrice,
    emoji: '🧬',
    seedEmoji: '🧪',
    generation: newGeneration,
    parentAId: itemA.id,
    parentBId: itemB.id,
    compatibleCategory: compatibleCategory
  };
};
