
export interface RuinDef {
  id: string;
  name: string;
  emoji: string;
  fragmentId: string;
  description: string;
}

export interface FragmentDef {
  id: string;
  name: string;
  emoji: string;
}

export const GENERIC_FRAGMENT_ID = 'fragment_unknown';

export const FRAGMENTS: FragmentDef[] = [
  { id: 'fragment_maya', name: 'マヤの水捌け装置の破片', emoji: '🗿' },
  { id: 'fragment_nueva', name: 'ヌエバエスパーニャの破片', emoji: '🏺' },
];

export const RUINS: RuinDef[] = [
  {
    id: 'ruin_maya',
    name: 'マヤの水捌け装置',
    emoji: '🏯',
    fragmentId: 'fragment_maya',
    description: '古代マヤ文明の高度な水利施設。'
  },
  {
    id: 'ruin_nueva',
    name: 'ヌエバエスパーニャ',
    emoji: '🏰',
    fragmentId: 'fragment_nueva',
    description: '新大陸の植民地時代の面影を残す遺跡。'
  }
];

export const FRAGMENTS_TO_BUILD_RUIN = 100;
export const PROFIT_COLLECTION_TIME_SEC = 3600; // 1 hour
export const PROFIT_PER_RUIN = 1000000; // 1 million NAM per ruin
