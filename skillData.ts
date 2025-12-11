
import { SkillCategory } from './types';

export const SKILL_RESET_COST = 500000;
export const SKILL_POINTS_STEP = 10;

// Bonus Definitions (per 10 points)
export const SKILL_BONUS_PER_STEP = {
  [SkillCategory.CROP_SPEED]: 0.02, // 2% faster per 10 points
  [SkillCategory.MINE_SPEED]: 0.02, // 2% faster per 10 points
  [SkillCategory.SELL_PRICE]: 0.05, // 5% price increase per 10 points
  [SkillCategory.FRAGMENT_RATE]: 0.01, // +1% drop rate per 10 points
  [SkillCategory.RECRUIT_SPEED]: 0.05, // 5% faster per 10 points
  [SkillCategory.TENANT_SPEED]: 0.05, // 5% faster per 10 points
};

export const SKILL_LABELS: Record<SkillCategory, string> = {
  [SkillCategory.CROP_SPEED]: '作物生育時間短縮',
  [SkillCategory.MINE_SPEED]: '鉱山採掘時間短縮',
  [SkillCategory.SELL_PRICE]: '売却金額UP',
  [SkillCategory.FRAGMENT_RATE]: '破片ドロップ率UP',
  [SkillCategory.RECRUIT_SPEED]: '国民斡旋時間短縮',
  [SkillCategory.TENANT_SPEED]: 'テナント利益回収短縮',
};

export const getSkillBonus = (category: SkillCategory, points: number) => {
  const steps = Math.floor(points / SKILL_POINTS_STEP);
  return steps * SKILL_BONUS_PER_STEP[category];
};
