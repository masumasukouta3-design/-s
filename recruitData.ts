

export const BASE_RECRUIT_TIME_SEC = 24 * 3600; // 24 Hours
export const BASE_RECRUIT_COUNT = 1;

// Items
export const RECRUIT_ITEM_COUNT_COST = 5; // Costs 5 Citizens
export const RECRUIT_ITEM_SPEED_COST = 5; // Costs 5 Citizens

export const EFFECT_PER_LEVEL_COUNT = 1; // +1 Citizen per level
export const EFFECT_PER_LEVEL_SPEED_SEC = 3600; // -1 Hour per level

export const MAX_SPEED_LEVEL = 23; // Cap speed reduction to avoid negative time (24h - 23h = 1h minimum)

export const getRecruitCount = (levelCount: number) => {
  return BASE_RECRUIT_COUNT + (levelCount * EFFECT_PER_LEVEL_COUNT);
};

export const getRecruitTime = (levelSpeed: number) => {
  const reduction = levelSpeed * EFFECT_PER_LEVEL_SPEED_SEC;
  return Math.max(3600, BASE_RECRUIT_TIME_SEC - reduction); // Minimum 1 hour
};
