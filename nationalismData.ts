
import { NationBonusType, TraitCategory, NationTraitDef } from './types';

export const NATION_BUY_PRICE = 5000000; // 5 Million to buy a nation slot
export const TRAIT_REROLL_PRICE = 100000; // 100k to reroll a specific trait
export const BONUS_PER_TRAIT_PERCENT = 0.1; // 10% benefit per matching trait
export const FRAGMENT_RATE_BONUS = 0.05; // +5% per matching trait for fragments

// Define the groups based on the prompt's matrix
// Group 1: Reduces Country Profit Time
const GROUP_1 = [
  'ファシズム', 'ポピュリスト', 'カール大帝', 'カナート', 'コンビナート', '砂漠', 'ボクシング'
];

// Group 2: Reduces Crop Growth Time
const GROUP_2 = [
  '共産主義', 'ポルポト', 'バイバルス', '緑の革命', '刀鍛冶', '地中海', 'プロ野球'
];

// Group 3: Increases Sell Price
const GROUP_3 = [
  '自由主義', 'サラディン', '獅子王', '白の革命', 'シリコンバレー', 'ジャングル', 'NBA'
];

// Group 4: Reduces Mine Collection Time
const GROUP_4 = [
  '絶対王政', '太宗', '徳川家康', 'ピンクの革命', '多目的ダム', 'フィヨルド', 'コロッセウム'
];

// Group 5: Increases Fragment Drop Rate
const GROUP_5 = [
  '立憲君主制', '安倍晋三', 'フリードリヒ2世', '有輪棃', '研究都市', '氷河', '歌舞伎'
];

// Group 6: Reduces Ruins Profit Time
const GROUP_6 = [
  '共産王政', '1代目の息子', 'ヒトラー', 'アグロフォレストリ', 'ウーヴンシティ', 'タイガ', 'コーヒーハウス'
];

// Map specific trait names to their bonus types
const traitMap: Record<string, NationBonusType> = {};

[
  { list: GROUP_1, type: NationBonusType.REDUCE_COUNTRY_TIME },
  { list: GROUP_2, type: NationBonusType.REDUCE_CROP_TIME },
  { list: GROUP_3, type: NationBonusType.INCREASE_SELL_PRICE },
  { list: GROUP_4, type: NationBonusType.REDUCE_MINE_TIME },
  { list: GROUP_5, type: NationBonusType.INCREASE_FRAGMENT_RATE },
  { list: GROUP_6, type: NationBonusType.REDUCE_RUIN_TIME },
].forEach(group => {
  group.list.forEach(name => {
    traitMap[name] = group.type;
  });
});

export const getTraitBonusType = (traitName: string): NationBonusType | undefined => {
  return traitMap[traitName];
};

// Define Categories and their available options
export const TRAIT_OPTIONS: Record<TraitCategory, string[]> = {
  [TraitCategory.IDEOLOGY]: ['ファシズム', '共産主義', '自由主義', '絶対王政', '立憲君主制', '共産王政'],
  [TraitCategory.LEADER]: ['ポピュリスト', 'ポルポト', 'サラディン', '太宗', '安倍晋三', '1代目の息子'],
  [TraitCategory.HERO]: ['カール大帝', 'バイバルス', '獅子王', '徳川家康', 'フリードリヒ2世', 'ヒトラー'],
  [TraitCategory.AGRICULTURE]: ['カナート', '緑の革命', '白の革命', 'ピンクの革命', '有輪棃', 'アグロフォレストリ'],
  [TraitCategory.INDUSTRY]: ['コンビナート', '刀鍛冶', 'シリコンバレー', '多目的ダム', '研究都市', 'ウーヴンシティ'],
  [TraitCategory.TERRAIN]: ['砂漠', '地中海', 'ジャングル', 'フィヨルド', '氷河', 'タイガ'],
  [TraitCategory.ENTERTAINMENT]: ['ボクシング', 'プロ野球', 'NBA', 'コロッセウム', '歌舞伎', 'コーヒーハウス'],
};

export const getRandomTrait = (category: TraitCategory): string => {
  const options = TRAIT_OPTIONS[category];
  return options[Math.floor(Math.random() * options.length)];
};

export const getBonusDescription = (type: NationBonusType): string => {
  switch (type) {
    case NationBonusType.REDUCE_COUNTRY_TIME: return '国の利益回収短縮';
    case NationBonusType.REDUCE_CROP_TIME: return '作物生産時間短縮';
    case NationBonusType.INCREASE_SELL_PRICE: return '売却金額UP';
    case NationBonusType.REDUCE_MINE_TIME: return '鉱山回収時間短縮';
    case NationBonusType.INCREASE_FRAGMENT_RATE: return '破片ドロップ率UP';
    case NationBonusType.REDUCE_RUIN_TIME: return '遺跡利益回収短縮';
    default: return '';
  }
};
