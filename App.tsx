
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Briefcase, 
  Store, 
  TestTube, 
  Tractor, 
  Coins, 
  Ship, 
  Home, 
  Clock, 
  ArrowUpCircle,
  Play,
  CheckCircle2,
  Lock,
  Pyramid,
  Timer,
  Hammer,
  Building,
  Factory,
  Users,
  TrendingUp,
  ShoppingBag,
  Pickaxe,
  Gem,
  Sword,
  Sparkles,
  Globe2,
  Flag,
  UserPlus,
  RefreshCw,
  Settings,
  Save,
  Download,
  Copy,
  MousePointer2,
  Book,
  Crown,
  Cat,
  Upload,
  Dna,
  ClipboardList
} from 'lucide-react';
import { PixelButton, PixelCard, PixelBadge, PixelAccordion } from './components/PixelComponents';
import { CountryTab } from './components/CountryTab';
import { NationalismTab } from './components/NationalismTab';
import { GmoTab } from './components/GmoTab';
import { RecordTab } from './components/RecordTab';
import { 
  CurrencyType, 
  Wallet, 
  ItemDef, 
  ItemStats, 
  FacilityDef, 
  FacilityInstance, 
  Inventory,
  FacilityType,
  ItemCategory,
  TenantInstance,
  CompanyInstance,
  CompanyDef,
  ProductDef,
  CountryInstance,
  CountryDef,
  NationInstance,
  TraitCategory,
  NationBonusType,
  SkillCategory,
  RecruitmentState,
  TreasureDef,
  CreatureDef,
  CreatureInstance,
  GMODef,
  Tab
} from './types';
import { 
  ITEMS, 
  FACILITIES, 
  BASE_GROWTH_TIME_SEC, 
  MAX_LEVEL,
  LEVEL_TIME_REDUCTION_PERCENT,
  MAX_FACILITY_COUNT
} from './constants';
import {
  GENERIC_FRAGMENT_ID,
  FRAGMENTS,
  RUINS,
  FRAGMENTS_TO_BUILD_RUIN,
  PROFIT_COLLECTION_TIME_SEC,
  PROFIT_PER_RUIN
} from './ruinsData';
import {
  COMPANIES,
  CITIZEN_ITEM_ID,
  CITIZEN_DEF,
  MARKET_CAP_PER_MAX_PROD,
  MARKET_CAP_PER_CITIZEN
} from './companyData';
import { PRODUCTS } from './productData';
import {
  TENANT_BUY_PRICE,
  TENANT_MAX_COMPANIES,
  TENANT_PROFIT_TIME_SEC,
  TENANT_CITIZEN_BONUS_PERCENT
} from './tenantData';
import {
  MINERALS,
  WEAPONS,
  MINE_COLLECTION_TIME_SEC,
  MINE_YIELD_COUNT
} from './miningData';
import {
  COUNTRIES,
  SPECIALTIES,
  BONDS,
  COUNTRY_PRODUCTION_TIME_SEC,
  calculateYield,
  getUpgradeCost
} from './countryData';
import {
  NATION_BUY_PRICE,
  TRAIT_REROLL_PRICE,
  BONUS_PER_TRAIT_PERCENT,
  FRAGMENT_RATE_BONUS,
  getRandomTrait,
  getTraitBonusType
} from './nationalismData';
import {
  SKILL_RESET_COST,
  SKILL_POINTS_STEP,
  SKILL_LABELS,
  getSkillBonus
} from './skillData';
import {
  BASE_RECRUIT_TIME_SEC,
  RECRUIT_ITEM_COUNT_COST,
  RECRUIT_ITEM_SPEED_COST,
  EFFECT_PER_LEVEL_COUNT,
  EFFECT_PER_LEVEL_SPEED_SEC,
  MAX_SPEED_LEVEL,
  getRecruitCount,
  getRecruitTime
} from './recruitData';
import { TREASURES } from './treasureData';
import {
  CREATURES,
  CREATURE_LIMIT,
  CREATURE_MAX_LEVEL,
  FOOD_PER_LEVEL,
  UNLOCKED_BONUS_DIVISOR
} from './creatureData';
import { ItemIcon } from './components/ItemIcon';

// --- Helper Components ---

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-2 min-w-[60px] rounded transition-all ${
      active ? 'bg-yellow-400 text-black translate-y-[-4px] shadow-[4px_4px_0_0_rgba(0,0,0,1)] border-2 border-black' : 'text-gray-500 hover:bg-gray-100'
    }`}
  >
    <div className={`w-5 h-5 ${active ? 'animate-bounce' : ''}`}>{icon}</div>
    <span className="text-[10px] font-bold mt-1 whitespace-nowrap">{label}</span>
  </button>
);

interface FacilityCardProps {
  facility: FacilityInstance;
  def: FacilityDef;
  inventory: Inventory;
  allowedItems: (ItemDef | GMODef)[];
  onPlant: (fid: string, itemId: string) => void;
  onHarvest: (fid: string) => void;
  onUpgrade: (fid: string) => void;
  calculateGrowthTime: (level: number) => number;
}

const FacilityCard: React.FC<FacilityCardProps> = ({ 
  facility, def, inventory, allowedItems, 
  onPlant, onHarvest, onUpgrade, calculateGrowthTime 
}) => {
  const isGrowing = facility.status === 'GROWING';
  const isReady = facility.status === 'READY';
  
  // Calculate progress
  const progressPercent = facility.growthDuration > 0 
    ? (facility.currentProgress / facility.growthDuration) * 100 
    : 0;
    
  const plantedItem = facility.plantedItemId 
    ? allowedItems.find(i => i.id === facility.plantedItemId) 
    : null;

  const upgradeCost = Math.floor(def.buyPrice * 0.2 * facility.level);
  const isMaxLevel = facility.level >= MAX_LEVEL;

  return (
    <div className="bg-white border-4 border-black p-3 flex flex-col justify-between relative shadow-[4px_4px_0_0_rgba(0,0,0,0.1)]">
       <div className="flex justify-between items-start mb-2 border-b-2 border-gray-100 pb-1">
          <div className="flex items-center gap-1">
             <span className="text-2xl">{def.emoji}</span>
             <div>
                <div className="text-xs text-gray-400 font-bold">Lv.{facility.level}</div>
             </div>
          </div>
          {!isMaxLevel && (
             <button 
               onClick={() => onUpgrade(facility.id)}
               className="text-[10px] bg-blue-100 text-blue-800 px-1 border border-blue-300 hover:bg-blue-200"
               title={`強化費用: ${upgradeCost} NAM`}
             >
                UP ({upgradeCost})
             </button>
          )}
       </div>

       <div className="flex-1 flex flex-col justify-center items-center py-2">
          {facility.status === 'IDLE' && (
             <div className="w-full">
                <select 
                   className="w-full text-xs border-2 border-gray-300 p-1 bg-gray-50 mb-1"
                   onChange={(e) => {
                      if(e.target.value) onPlant(facility.id, e.target.value);
                   }}
                   value=""
                >
                   <option value="">何を育てる？</option>
                   {allowedItems.map(item => (
                      <option key={item.id} value={item.id}>
                         {item.name} (所持: {inventory[item.id]||0})
                      </option>
                   ))}
                </select>
                <div className="text-[10px] text-gray-400 text-center">必要: {def.baseCapacity}個</div>
             </div>
          )}

          {isGrowing && (
             <div className="w-full text-center">
                <div className="flex justify-center mb-1">
                    <ItemIcon item={plantedItem} type="seed" size="text-2xl" />
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden border border-gray-400">
                   <div className="h-full bg-green-500 transition-all duration-1000" style={{width: `${progressPercent}%`}}></div>
                </div>
                <div className="text-[10px] mt-1 text-gray-500">
                   あと {Math.ceil((facility.growthDuration - facility.currentProgress)/60)}分
                </div>
             </div>
          )}

          {isReady && (
             <div className="w-full text-center">
                 <div className="flex justify-center mb-2 animate-bounce">
                     <ItemIcon item={plantedItem} type="crop" size="text-4xl" />
                 </div>
                 <PixelButton variant="warning" fullWidth onClick={() => onHarvest(facility.id)} className="text-xs py-1">
                    収穫する
                 </PixelButton>
             </div>
          )}
       </div>
    </div>
  );
};

interface FacilityGroupProps {
  type: FacilityType;
  def: FacilityDef;
  facilities: FacilityInstance[];
  isOpen: boolean;
  onToggle: () => void;
  inventory: Inventory;
  allowedItems: (ItemDef | GMODef)[];
  onPlant: (fid: string, iid: string) => void;
  onPlantAll: (type: FacilityType, iid: string) => void;
  onHarvest: (fid: string) => void;
  onUpgrade: (fid: string) => void;
  onUpgradeAll: (type: FacilityType) => void;
  calculateGrowthTime: (lvl: number) => number;
}

const FacilityGroup: React.FC<FacilityGroupProps> = ({
  type, def, facilities, isOpen, onToggle, inventory, allowedItems,
  onPlant, onPlantAll, onHarvest, onUpgrade, onUpgradeAll, calculateGrowthTime
}) => {
   const [selectedPlantAll, setSelectedPlantAll] = React.useState('');

   return (
      <PixelAccordion 
         title={`${def.emoji} ${def.name}一覧 (${facilities.length})`} 
         isOpen={isOpen} 
         onToggle={onToggle}
         color="bg-white"
         icon={<Tractor />}
      >
         <div className="mb-4 bg-gray-100 p-2 border border-gray-300 flex flex-wrap gap-2 items-center justify-between">
             <div className="flex gap-2 items-center flex-1 min-w-[200px]">
                 <select 
                    className="border-2 border-black p-1 text-sm flex-1"
                    value={selectedPlantAll}
                    onChange={(e) => setSelectedPlantAll(e.target.value)}
                 >
                    <option value="">まとめて植える...</option>
                    {allowedItems.map(item => (
                       <option key={item.id} value={item.id}>
                          {item.name} ({inventory[item.id]||0})
                       </option>
                    ))}
                 </select>
                 <PixelButton 
                    className="text-xs whitespace-nowrap"
                    disabled={!selectedPlantAll}
                    onClick={() => {
                       if(selectedPlantAll) onPlantAll(type, selectedPlantAll);
                    }}
                 >
                    実行
                 </PixelButton>
             </div>
             <div>
                 <PixelButton variant="secondary" className="text-xs" onClick={() => onUpgradeAll(type)}>
                    まとめて強化
                 </PixelButton>
             </div>
         </div>
         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {facilities.map(f => (
               <FacilityCard 
                  key={f.id} 
                  facility={f} 
                  def={def} 
                  inventory={inventory} 
                  allowedItems={allowedItems}
                  onPlant={onPlant}
                  onHarvest={onHarvest}
                  onUpgrade={onUpgrade}
                  calculateGrowthTime={calculateGrowthTime}
               />
            ))}
         </div>
      </PixelAccordion>
   );
};

// --- Helper Functions ---
const generateId = () => Math.random().toString(36).substr(2, 9);

const INITIAL_STATS: ItemStats = { taste: 0, longevity: 0, looks: 0 };

export default function App() {
  // --- State ---
  const [wallet, setWallet] = useState<Wallet>({ type: 'ナム', amount: 100000000 }); 
  const [massCoin, setMassCoin] = useState<number>(0);
  const [inventory, setInventory] = useState<Inventory>({ [CITIZEN_ITEM_ID]: 0 }); 
  
  const [facilities, setFacilities] = useState<FacilityInstance[]>([]);
  const [itemStats, setItemStats] = useState<Record<string, ItemStats>>({});

  // Skill State
  const [skillAllocations, setSkillAllocations] = useState<Record<SkillCategory, number>>({
    [SkillCategory.CROP_SPEED]: 0,
    [SkillCategory.MINE_SPEED]: 0,
    [SkillCategory.SELL_PRICE]: 0,
    [SkillCategory.FRAGMENT_RATE]: 0,
    [SkillCategory.RECRUIT_SPEED]: 0,
    [SkillCategory.TENANT_SPEED]: 0,
  });

  // Recruitment State
  const [recruitment, setRecruitment] = useState<RecruitmentState>({
    lastRecruitTime: null,
    levelCount: 0,
    levelSpeed: 0
  });

  // Ruins State
  const [ruinProfitStartTime, setRuinProfitStartTime] = useState<number | null>(null);
  const [ruinProfitProgress, setRuinProfitProgress] = useState<number>(0);

  // Tenant & Company State
  const [tenants, setTenants] = useState<TenantInstance[]>([]);
  const [companies, setCompanies] = useState<CompanyInstance[]>([]);

  // Mine State
  const [mineStartTime, setMineStartTime] = useState<number | null>(null);
  const [mineProgress, setMineProgress] = useState<number>(0);
  const [showMineResult, setShowMineResult] = useState<Inventory | null>(null); 

  // Country State
  const [countries, setCountries] = useState<CountryInstance[]>([]);

  // Nationalism State
  const [nations, setNations] = useState<NationInstance[]>([]);
  const [activeNationId, setActiveNationId] = useState<string | null>(null);

  // Creature State
  const [creatures, setCreatures] = useState<CreatureInstance[]>([]);

  // GMO State
  const [gmoItems, setGmoItems] = useState<GMODef[]>([]);

  const [activeTab, setActiveTab] = useState<Tab>(Tab.FARM);
  
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    [FacilityType.FIELD]: true,
    [FacilityType.SHIP]: true,
    [FacilityType.RANCH]: true,
    [ItemCategory.CROP]: true,
    [ItemCategory.FISH]: true,
    [ItemCategory.LIVESTOCK]: true,
    [ItemCategory.PRODUCT]: true,
    [ItemCategory.MINERAL]: true,
    [ItemCategory.WEAPON]: true,
    [ItemCategory.SPECIALTY]: true,
    [ItemCategory.BOND]: true,
    [ItemCategory.GMO]: true,
    [ItemCategory.MACHINE]: true,
    'TENANT_LIST': true,
    'COMPANY_LIST': true
  });

  // System Tab State
  const [saveString, setSaveString] = useState('');
  const [importString, setImportString] = useState('');

  const toggleCategory = (cat: string) => {
    setOpenCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  // --- Calculations ---

  const totalSkillPoints = useMemo(() => {
    return (Object.values(itemStats) as ItemStats[]).reduce((sum, stats) => sum + stats.taste + stats.longevity + stats.looks, 0);
  }, [itemStats]);

  const usedSkillPoints = useMemo(() => {
    return (Object.values(skillAllocations) as number[]).reduce((sum, points) => sum + points, 0);
  }, [skillAllocations]);

  const availableSkillPoints = totalSkillPoints - usedSkillPoints;

  // --- Creature Bonus Calculation ---
  const unlockedCreatureCount = useMemo(() => creatures.filter(c => c.isUnlocked).length, [creatures]);
  const creaturePriceMultiplier = useMemo(() => 1 + (unlockedCreatureCount / UNLOCKED_BONUS_DIVISOR), [unlockedCreatureCount]);

  // --- Bonus Calculation ---
  const activeNationBonuses = useMemo(() => {
    const counts = {
      [NationBonusType.REDUCE_COUNTRY_TIME]: 0,
      [NationBonusType.REDUCE_CROP_TIME]: 0,
      [NationBonusType.INCREASE_SELL_PRICE]: 0,
      [NationBonusType.REDUCE_MINE_TIME]: 0,
      [NationBonusType.INCREASE_FRAGMENT_RATE]: 0,
      [NationBonusType.REDUCE_RUIN_TIME]: 0,
    };

    if (activeNationId) {
      const activeNation = nations.find(n => n.id === activeNationId);
      if (activeNation) {
        Object.values(activeNation.traits).forEach((trait: unknown) => {
           const traitStr = trait as string;
           const type = getTraitBonusType(traitStr);
           if (type) {
             counts[type]++;
           }
        });
      }
    }
    return counts;
  }, [activeNationId, nations]);

  const getActiveRecruitTime = useCallback(() => {
    // Base Calculation based on items
    let time = getRecruitTime(recruitment.levelSpeed);
    
    // Apply Skill Bonus
    const skillBonus = getSkillBonus(SkillCategory.RECRUIT_SPEED, skillAllocations[SkillCategory.RECRUIT_SPEED]);
    time = Math.floor(time * (1 - skillBonus));

    return Math.max(60, time); // Minimum 1 minute safety
  }, [recruitment.levelSpeed, skillAllocations]);

  // Generic Time Reducer applying Nationalism + Skills
  const getEffectiveTime = useCallback((baseTime: number, nationBonusLevel: number, skillCategory?: SkillCategory) => {
    let factor = 1;
    
    // Nationalism Bonus
    factor -= (nationBonusLevel * BONUS_PER_TRAIT_PERCENT);
    
    // Skill Bonus
    if (skillCategory) {
      factor -= getSkillBonus(skillCategory, skillAllocations[skillCategory]);
    }

    // Cap reduction at 90% (0.1 multiplier)
    factor = Math.max(0.1, factor);
    
    return Math.floor(baseTime * factor);
  }, [skillAllocations]);

  const calculateGrowthTime = useCallback((level: number) => {
    const levelReduction = (level - 1) * LEVEL_TIME_REDUCTION_PERCENT;
    // Base reduction cap for Facility Level
    let factor = 1 - Math.min(levelReduction, 0.8);
    
    // Nationalism
    factor -= (activeNationBonuses[NationBonusType.REDUCE_CROP_TIME] * BONUS_PER_TRAIT_PERCENT);
    
    // Skill
    factor -= getSkillBonus(SkillCategory.CROP_SPEED, skillAllocations[SkillCategory.CROP_SPEED]);

    factor = Math.max(0.1, factor); // Cap max speed
    return Math.floor(BASE_GROWTH_TIME_SEC * factor);
  }, [activeNationBonuses, skillAllocations]);

  const calculateSellPrice = (item: ItemDef | GMODef, stats: ItemStats) => {
    const multiplier = 1 + ((stats.taste + stats.longevity + stats.looks) * 0.1); 
    let price = Math.floor(item.baseSellPrice * multiplier);

    // Nationalism Bonus
    const nationBonusLevel = activeNationBonuses[NationBonusType.INCREASE_SELL_PRICE];
    let totalBonus = nationBonusLevel * BONUS_PER_TRAIT_PERCENT;

    // Skill Bonus
    totalBonus += getSkillBonus(SkillCategory.SELL_PRICE, skillAllocations[SkillCategory.SELL_PRICE]);

    price = Math.floor(price * (1 + totalBonus));

    // Creature Bonus (Global multiplier)
    price = Math.floor(price * creaturePriceMultiplier);

    return price;
  };

  // Calculate Company Market Cap
  const calculateCompanyMarketCap = (company: CompanyInstance) => {
    const def = COMPANIES.find(c => c.id === company.defId);
    if (!def) return 0;
    
    const prodBonus = company.maxProducedAtOnce * MARKET_CAP_PER_MAX_PROD;
    const citizenBonus = company.assignedCitizens * MARKET_CAP_PER_CITIZEN;
    
    return def.baseMarketCap + prodBonus + citizenBonus;
  };

  // --- Initialization ---
  useEffect(() => {
    const initialFacilities: FacilityInstance[] = [
      { id: generateId(), type: FacilityType.FIELD, level: 1, status: 'IDLE', plantedItemId: null, plantedAt: null, growthDuration: 0, currentProgress: 0 },
      { id: generateId(), type: FacilityType.SHIP, level: 1, status: 'IDLE', plantedItemId: null, plantedAt: null, growthDuration: 0, currentProgress: 0 },
      { id: generateId(), type: FacilityType.RANCH, level: 1, status: 'IDLE', plantedItemId: null, plantedAt: null, growthDuration: 0, currentProgress: 0 },
    ];
    setFacilities(initialFacilities);

    const stats: Record<string, ItemStats> = {};
    ITEMS.forEach(item => {
      stats[item.id] = { ...INITIAL_STATS };
    });
    setItemStats(stats);
  }, []);

  // --- Game Loop ---
  useEffect(() => {
    const tick = setInterval(() => {
      const now = Date.now();

      // Facility Growth
      setFacilities(prevFacilities => {
        let changed = false;
        const newFacilities = prevFacilities.map(fac => {
          if (fac.status === 'GROWING') {
            const nextProgress = fac.currentProgress + 1;
            if (nextProgress >= fac.growthDuration) {
              changed = true;
              return { ...fac, status: 'READY' as const, currentProgress: fac.growthDuration };
            }
            changed = true;
            return { ...fac, currentProgress: nextProgress };
          }
          return fac;
        });
        return changed ? newFacilities : prevFacilities;
      });

      // Ruins Profit
      const ruinsDuration = getEffectiveTime(PROFIT_COLLECTION_TIME_SEC, activeNationBonuses[NationBonusType.REDUCE_RUIN_TIME]);
      setRuinProfitStartTime(prevStart => {
        if (prevStart) {
          const elapsed = (now - prevStart) / 1000;
          if (elapsed < ruinsDuration) {
             setRuinProfitProgress(elapsed);
          } else {
             setRuinProfitProgress(ruinsDuration);
          }
        } else {
          setRuinProfitProgress(0);
        }
        return prevStart;
      });

      // Tenant Profit
      const tenantDuration = getEffectiveTime(TENANT_PROFIT_TIME_SEC, 0, SkillCategory.TENANT_SPEED);
      setTenants(prev => prev.map(tenant => {
        if (tenant.profitCollectionStartTime) {
          const elapsed = (now - tenant.profitCollectionStartTime) / 1000;
          const cappedElapsed = Math.min(elapsed, tenantDuration);
          if (cappedElapsed !== tenant.profitProgress) {
            return { ...tenant, profitProgress: cappedElapsed };
          }
        }
        return tenant;
      }));

      // Mine Progress
      const mineDuration = getEffectiveTime(MINE_COLLECTION_TIME_SEC, activeNationBonuses[NationBonusType.REDUCE_MINE_TIME], SkillCategory.MINE_SPEED);
      setMineStartTime(prevStart => {
        if (prevStart) {
          const elapsed = (now - prevStart) / 1000;
          if (elapsed < mineDuration) {
            setMineProgress(elapsed);
          } else {
            setMineProgress(mineDuration);
          }
        } else {
          setMineProgress(0);
        }
        return prevStart;
      });

      // Country Production Progress
      const countryDuration = getEffectiveTime(COUNTRY_PRODUCTION_TIME_SEC, activeNationBonuses[NationBonusType.REDUCE_COUNTRY_TIME]);
      setCountries(prev => prev.map(country => {
        if (country.status === 'PRODUCING' && country.productionStartTime) {
          const elapsed = (now - country.productionStartTime) / 1000;
          if (elapsed >= countryDuration) {
            return { ...country, status: 'READY', productionProgress: countryDuration };
          }
          return { ...country, productionProgress: elapsed };
        }
        return country;
      }));

    }, 1000); 
    return () => clearInterval(tick);
  }, [activeNationBonuses, getEffectiveTime]); 

  // --- Basic Actions ---

  const buyItem = (item: ItemDef | GMODef, amount: number) => {
    const cost = item.buyPrice * amount;
    if (wallet.amount >= cost) {
      setWallet(prev => ({ ...prev, amount: prev.amount - cost }));
      setInventory(prev => ({ ...prev, [item.id]: (prev[item.id] || 0) + amount }));
    } else {
      alert("お金が足りません！");
    }
  };

  const buyFacility = (def: FacilityDef, amount: number) => {
    const currentCount = facilities.filter(f => f.type === def.type).length;
    if (currentCount + amount > def.maxLimit) {
      alert(`この施設は${def.maxLimit}個までしか持てません。`);
      return;
    }
    const cost = def.buyPrice * amount;
    if (wallet.amount >= cost) {
      setWallet(prev => ({ ...prev, amount: prev.amount - cost }));
      const newFacilities: FacilityInstance[] = [];
      for(let i=0; i<amount; i++) {
        newFacilities.push({
          id: generateId(),
          type: def.type,
          level: 1,
          status: 'IDLE',
          plantedItemId: null,
          plantedAt: null,
          growthDuration: 0,
          currentProgress: 0
        });
      }
      setFacilities(prev => [...prev, ...newFacilities]);
    } else {
      alert("お金が足りません！");
    }
  };

  const plant = (facilityId: string, itemId: string) => {
    const facility = facilities.find(f => f.id === facilityId);
    if (!facility) return;
    const def = FACILITIES.find(f => f.type === facility.type);
    if (!def) return;
    const requiredAmount = def.baseCapacity;
    const currentStock = inventory[itemId] || 0;

    if (currentStock < requiredAmount) {
      alert(`${def.baseCapacity}個の種/稚魚が必要です。`);
      return;
    }

    setInventory(prev => ({ ...prev, [itemId]: prev[itemId] - requiredAmount }));
    setFacilities(prev => prev.map(f => {
      if (f.id === facilityId) {
        return {
          ...f,
          status: 'GROWING',
          plantedItemId: itemId,
          plantedAt: Date.now(),
          growthDuration: calculateGrowthTime(f.level),
          currentProgress: 0
        };
      }
      return f;
    }));
  };

  const plantAllInCategory = (facilityType: FacilityType, itemId: string) => {
    const def = FACILITIES.find(f => f.type === facilityType);
    if (!def) return;
    const capacity = def.baseCapacity;
    
    let availableStock = inventory[itemId] || 0;
    let plantsCount = 0;

    const newFacilities = facilities.map(f => {
      if (f.type === facilityType && f.status === 'IDLE' && availableStock >= capacity) {
        availableStock -= capacity;
        plantsCount++;
        return {
          ...f,
          status: 'GROWING' as const,
          plantedItemId: itemId,
          plantedAt: Date.now(),
          growthDuration: calculateGrowthTime(f.level),
          currentProgress: 0
        };
      }
      return f;
    });

    if (plantsCount > 0) {
      setInventory(prev => ({ ...prev, [itemId]: availableStock }));
      setFacilities(newFacilities);
    }
  };

  const harvest = (facilityId: string) => {
    const facility = facilities.find(f => f.id === facilityId);
    if (!facility || facility.status !== 'READY' || !facility.plantedItemId) return;

    const def = FACILITIES.find(f => f.type === facility.type);
    const yieldAmount = def ? def.baseCapacity : 10;
    const harvestId = `${facility.plantedItemId}_harvested`;

    setInventory(prev => {
      const updates = { ...prev, [harvestId]: (prev[harvestId] || 0) + yieldAmount };
      
      // Calculate drop chance with Bonus
      const nationBonus = activeNationBonuses[NationBonusType.INCREASE_FRAGMENT_RATE] * FRAGMENT_RATE_BONUS;
      const skillBonus = getSkillBonus(SkillCategory.FRAGMENT_RATE, skillAllocations[SkillCategory.FRAGMENT_RATE]);
      const dropChance = 0.05 + nationBonus + skillBonus;

      if (Math.random() < dropChance) {
        updates[GENERIC_FRAGMENT_ID] = (updates[GENERIC_FRAGMENT_ID] || 0) + 1;
      }
      return updates;
    });

    setFacilities(prev => prev.map(f => {
      if (f.id === facilityId) {
        return {
          ...f,
          status: 'IDLE',
          plantedItemId: null,
          plantedAt: null,
          growthDuration: 0,
          currentProgress: 0
        };
      }
      return f;
    }));
  };

  const sell = (inventoryId: string, amount: number) => {
    const baseId = inventoryId.replace('_harvested', '');
    
    // Check various categories
    const product = PRODUCTS.find(p => p.id === inventoryId);
    const weapon = WEAPONS.find(w => w.id === inventoryId);
    const mineral = MINERALS.find(m => m.id === inventoryId);
    const specialty = SPECIALTIES.find(s => s.id === inventoryId);
    const bond = BONDS.find(b => b.id === inventoryId);
    const gmo = gmoItems.find(g => g.id === baseId);

    const sellableItem = product || weapon || mineral || specialty || bond;

    // Apply sell price bonus
    const priceBonusLevel = activeNationBonuses[NationBonusType.INCREASE_SELL_PRICE];
    let priceMultiplier = 1 + (priceBonusLevel * BONUS_PER_TRAIT_PERCENT);
    priceMultiplier += getSkillBonus(SkillCategory.SELL_PRICE, skillAllocations[SkillCategory.SELL_PRICE]);

    if (sellableItem) {
        const basePrice = 'sellPrice' in sellableItem ? sellableItem.sellPrice : sellableItem.baseSellPrice;
        let finalPrice = Math.floor(basePrice * priceMultiplier);
        
        if (product || specialty) {
            finalPrice = Math.floor(finalPrice * creaturePriceMultiplier);
        }

        const totalValue = finalPrice * amount;
        
        setInventory(prev => {
          const current = prev[inventoryId] || 0;
          if (current < amount) return prev;
          return { ...prev, [inventoryId]: current - amount };
       });
       setWallet(prev => ({ ...prev, amount: prev.amount + totalValue }));
       return;
    }

    // Check if it's a crop/item or GMO
    const itemDef = ITEMS.find(i => i.id === baseId) || gmo;
    if (itemDef) {
        const stats = itemStats[baseId] || INITIAL_STATS;
        // calculateSellPrice already includes the Nationalism & Skill & Creature bonus
        const unitPrice = calculateSellPrice(itemDef, stats);
        const totalValue = unitPrice * amount;

        setInventory(prev => {
          const current = prev[inventoryId] || 0;
          if (current < amount) return prev;
          return { ...prev, [inventoryId]: current - amount };
        });
        setWallet(prev => ({ ...prev, amount: prev.amount + totalValue }));
        return;
    }
  };

  const sellAll = (inventoryId: string) => {
    const amount = inventory[inventoryId] || 0;
    if (amount > 0) sell(inventoryId, amount);
  };

  const upgradeFacility = (facilityId: string) => {
    const facility = facilities.find(f => f.id === facilityId);
    if (!facility || facility.level >= MAX_LEVEL) return;

    const def = FACILITIES.find(f => f.type === facility.type);
    if (!def) return;
    const cost = Math.floor(def.buyPrice * 0.2 * facility.level);

    if (wallet.amount >= cost) {
      setWallet(prev => ({ ...prev, amount: prev.amount - cost }));
      setFacilities(prev => prev.map(f => {
        if (f.id === facilityId) {
          return { ...f, level: f.level + 1 };
        }
        return f;
      }));
    } else {
      alert("お金が足りません！");
    }
  };

  const upgradeAllFacilities = (type: FacilityType) => {
    const def = FACILITIES.find(f => f.type === type);
    if (!def) return;
    const targets = facilities.filter(f => f.type === type && f.level < MAX_LEVEL).sort((a, b) => a.level - b.level);
    
    let currentMoney = wallet.amount;
    const updates: { id: string, newLevel: number }[] = [];

    for (const f of targets) {
      const cost = Math.floor(def.buyPrice * 0.2 * f.level);
      if (currentMoney >= cost) {
        currentMoney -= cost;
        updates.push({ id: f.id, newLevel: f.level + 1 });
      } else {
        break;
      }
    }

    if (updates.length > 0) {
      setWallet(prev => ({ ...prev, amount: currentMoney }));
      setFacilities(prev => prev.map(f => {
        const update = updates.find(u => u.id === f.id);
        return update ? { ...f, level: update.newLevel } : f;
      }));
    }
  };

  const conductResearch = (itemId: string) => {
    const costAmount = 30;
    const harvestId = `${itemId}_harvested`;
    if ((inventory[harvestId] || 0) < costAmount) {
        alert("作物が足りません(30個必要)");
        return;
    }
    setInventory(prev => ({...prev, [harvestId]: prev[harvestId] - costAmount}));

    if (Math.random() < 0.2) {
        const statKeys: (keyof ItemStats)[] = ['taste', 'longevity', 'looks'];
        const randomStat = statKeys[Math.floor(Math.random() * statKeys.length)];
        setItemStats(prev => {
            const currentStats = prev[itemId] || { ...INITIAL_STATS };
            if (currentStats[randomStat] >= 5) return prev;
            return {
                ...prev,
                [itemId]: { ...currentStats, [randomStat]: currentStats[randomStat] + 1 }
            };
        });
        alert(`研究成功！ ${ITEMS.find(i=>i.id===itemId)?.name} のステータスが上がりました！`);
    } else {
        alert("研究失敗... 何も得られませんでした。");
    }
  };

  // --- Skill Actions ---
  const allocateSkillPoints = (category: SkillCategory) => {
    if (availableSkillPoints >= SKILL_POINTS_STEP) {
      setSkillAllocations(prev => ({
        ...prev,
        [category]: prev[category] + SKILL_POINTS_STEP
      }));
    } else {
      alert("スキルポイントが足りません (10pt単位)");
    }
  };

  const resetSkills = () => {
    if (wallet.amount >= SKILL_RESET_COST) {
      setWallet(prev => ({ ...prev, amount: prev.amount - SKILL_RESET_COST }));
      setSkillAllocations({
        [SkillCategory.CROP_SPEED]: 0,
        [SkillCategory.MINE_SPEED]: 0,
        [SkillCategory.SELL_PRICE]: 0,
        [SkillCategory.FRAGMENT_RATE]: 0,
        [SkillCategory.RECRUIT_SPEED]: 0,
        [SkillCategory.TENANT_SPEED]: 0,
      });
      alert("スキルポイントをリセットしました。");
    } else {
      alert(`お金が足りません (必要: ${SKILL_RESET_COST.toLocaleString()} NAM)`);
    }
  };

  // --- Nationalism Actions ---

  const buyNation = () => {
    if (wallet.amount < NATION_BUY_PRICE) {
      alert("お金が足りません。");
      return;
    }
    setWallet(prev => ({ ...prev, amount: prev.amount - NATION_BUY_PRICE }));
    
    const newNation: NationInstance = {
      id: generateId(),
      name: `国家 #${nations.length + 1}`,
      isLocked: false,
      traits: {
        [TraitCategory.IDEOLOGY]: getRandomTrait(TraitCategory.IDEOLOGY),
        [TraitCategory.LEADER]: getRandomTrait(TraitCategory.LEADER),
        [TraitCategory.HERO]: getRandomTrait(TraitCategory.HERO),
        [TraitCategory.AGRICULTURE]: getRandomTrait(TraitCategory.AGRICULTURE),
        [TraitCategory.INDUSTRY]: getRandomTrait(TraitCategory.INDUSTRY),
        [TraitCategory.TERRAIN]: getRandomTrait(TraitCategory.TERRAIN),
        [TraitCategory.ENTERTAINMENT]: getRandomTrait(TraitCategory.ENTERTAINMENT),
      }
    };
    setNations(prev => [...prev, newNation]);
  };

  const rerollTrait = (nationId: string, category: TraitCategory) => {
    const nation = nations.find(n => n.id === nationId);
    if (!nation || nation.isLocked) return;

    if (wallet.amount < TRAIT_REROLL_PRICE) {
      alert("厳選費用が足りません。");
      return;
    }
    setWallet(prev => ({ ...prev, amount: prev.amount - TRAIT_REROLL_PRICE }));
    
    const newTrait = getRandomTrait(category);
    setNations(prev => prev.map(n => n.id === nationId ? {
      ...n,
      traits: { ...n.traits, [category]: newTrait }
    } : n));
  };

  const confirmNation = (nationId: string) => {
    setNations(prev => prev.map(n => n.id === nationId ? { ...n, isLocked: true } : n));
  };

  const activateNation = (nationId: string) => {
    const nation = nations.find(n => n.id === nationId);
    if (nation && nation.isLocked) {
      setActiveNationId(nationId);
    }
  };

  // --- GMO Actions ---
  const handleSynthesizeGMO = (newItem: GMODef, costAmount: number, parentAId: string, parentBId: string) => {
     // Deduct ingredients
     const invIdA = parentAId.startsWith('gmo_') ? `${parentAId}_harvested` : `${parentAId}_harvested`;
     const invIdB = parentBId.startsWith('gmo_') ? `${parentBId}_harvested` : `${parentBId}_harvested`;

     setInventory(prev => ({
        ...prev,
        [invIdA]: (prev[invIdA] || 0) - costAmount,
        [invIdB]: (prev[invIdB] || 0) - costAmount,
     }));

     setGmoItems(prev => [...prev, newItem]);
     setItemStats(prev => ({ ...prev, [newItem.id]: { ...INITIAL_STATS } }));
     alert(`新種「${newItem.name}」が完成しました！`);
  };

  const handleDeleteGMO = (id: string) => {
     if (confirm("本当にこの品種を削除しますか？(所持している種や収穫物は残ります)")) {
         setGmoItems(prev => prev.filter(i => i.id !== id));
     }
  };

  // --- Creature Logic ---

  const buyCreature = (defId: string) => {
      const def = CREATURES.find(c => c.id === defId);
      if (!def) return;

      if (massCoin < def.priceMass) {
          alert("MASSコインが足りません。");
          return;
      }
      
      const currentCount = creatures.filter(c => c.defId === defId).length;
      if (currentCount >= CREATURE_LIMIT) {
          alert("これ以上この生物を飼うことはできません。");
          return;
      }

      setMassCoin(prev => prev - def.priceMass);
      setCreatures(prev => [...prev, {
          id: generateId(),
          defId: defId,
          level: 1,
          currentExp: 0,
          isUnlocked: false
      }]);
  };

  const bulkFeedCreatures = (foodItemId: string) => {
      // Find all creatures that eat this item and are not maxed
      const targets = creatures.filter(c => {
          const def = CREATURES.find(d => d.id === c.defId);
          return def && def.foodItemId === foodItemId && c.level < CREATURE_MAX_LEVEL;
      });

      if (targets.length === 0) {
          alert("このエサを食べる育成中の生物はいません。");
          return;
      }

      const totalOwned = inventory[foodItemId] || 0;
      if (totalOwned === 0) {
          alert("エサを持っていません。");
          return;
      }

      let foodUsed = 0;
      let remainingFood = totalOwned;
      const updates: { id: string, newLevel: number, newExp: number, unlocked: boolean }[] = [];

      for (const creature of targets) {
          if (remainingFood <= 0) break;
          
          let currentLevel = creature.level;
          let currentExp = creature.currentExp;
          
          while (currentLevel < CREATURE_MAX_LEVEL && remainingFood > 0) {
              const neededForNext = FOOD_PER_LEVEL - currentExp;
              const feedAmount = Math.min(remainingFood, neededForNext);
              
              remainingFood -= feedAmount;
              currentExp += feedAmount;
              foodUsed += feedAmount;

              if (currentExp >= FOOD_PER_LEVEL) {
                  currentLevel++;
                  currentExp = 0;
              }
          }
          
          updates.push({
              id: creature.id,
              newLevel: currentLevel,
              newExp: currentExp,
              unlocked: currentLevel >= CREATURE_MAX_LEVEL
          });
      }

      if (foodUsed > 0) {
          setInventory(prev => ({ ...prev, [foodItemId]: prev[foodItemId] - foodUsed }));
          setCreatures(prev => prev.map(c => {
              const update = updates.find(u => u.id === c.id);
              if (update) {
                  return { ...c, level: update.newLevel, currentExp: update.newExp, isUnlocked: update.unlocked };
              }
              return c;
          }));
          alert(`${targets.length}匹の生物に合計${foodUsed}個のエサを与えました！`);
      }
  };

  // --- Ruins Logic ---
  const exchangeFragment = (targetFragmentId: string) => {
    const cost = 1;
    if ((inventory[GENERIC_FRAGMENT_ID] || 0) < cost) {
      alert("「なにかの破片」が足りません。");
      return;
    }
    setInventory(prev => ({
      ...prev,
      [GENERIC_FRAGMENT_ID]: prev[GENERIC_FRAGMENT_ID] - cost,
      [targetFragmentId]: (prev[targetFragmentId] || 0) + 1
    }));
  };

  const buildRuin = (ruinId: string) => {
    const ruin = RUINS.find(r => r.id === ruinId);
    if (!ruin) return;
    const ownedFragments = inventory[ruin.fragmentId] || 0;
    if (ownedFragments < FRAGMENTS_TO_BUILD_RUIN) {
      alert("破片が足りません。");
      return;
    }
    setInventory(prev => ({
      ...prev,
      [ruin.fragmentId]: ownedFragments - FRAGMENTS_TO_BUILD_RUIN,
      [ruinId]: (prev[ruinId] || 0) + 1
    }));
    alert(`${ruin.name} を復元しました！`);
  };

  const startProfitCollection = () => {
    setRuinProfitStartTime(Date.now());
    setRuinProfitProgress(0);
  };

  const claimProfit = () => {
    const totalRuins = RUINS.reduce((sum, r) => sum + (inventory[r.id] || 0), 0);
    const profit = totalRuins * PROFIT_PER_RUIN;
    setWallet(prev => ({ ...prev, amount: prev.amount + profit }));
    setRuinProfitStartTime(null);
    setRuinProfitProgress(0);
    alert(`${profit} NAM を回収しました！`);
  };

  // --- Tenant Logic ---

  const buyTenant = () => {
    if (wallet.amount < TENANT_BUY_PRICE) {
      alert("お金が足りません！");
      return;
    }
    setWallet(prev => ({...prev, amount: prev.amount - TENANT_BUY_PRICE}));
    const newTenant: TenantInstance = {
      id: generateId(),
      name: `テナント #${tenants.length + 1}`,
      assignedCompanyIds: [],
      assignedCitizens: 0,
      profitCollectionStartTime: null,
      profitProgress: 0
    };
    setTenants(prev => [...prev, newTenant]);
  };

  const assignCompanyToTenant = (tenantId: string, companyInstanceId: string) => {
    const tenant = tenants.find(t => t.id === tenantId);
    const company = companies.find(c => c.instanceId === companyInstanceId);
    if (!tenant || !company) return;

    if (tenant.assignedCompanyIds.length >= TENANT_MAX_COMPANIES) {
      alert("このテナントは満員です。");
      return;
    }
    if (company.assignedTenantId) {
      alert("この会社は既に入居済みです。");
      return;
    }

    setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, assignedCompanyIds: [...t.assignedCompanyIds, companyInstanceId] } : t));
    setCompanies(prev => prev.map(c => c.instanceId === companyInstanceId ? { ...c, assignedTenantId: tenantId } : c));
  };

  const manageTenantCitizens = (tenantId: string, amount: number) => {
    const tenant = tenants.find(t => t.id === tenantId);
    if (!tenant) return;

    if (amount > 0) {
      const available = inventory[CITIZEN_ITEM_ID] || 0;
      if (available < amount) {
        alert("国民が足りません。");
        return;
      }
      setInventory(prev => ({ ...prev, [CITIZEN_ITEM_ID]: prev[CITIZEN_ITEM_ID] - amount }));
      setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, assignedCitizens: t.assignedCitizens + amount } : t));
    } else {
      const removeAmount = Math.abs(amount);
      if (tenant.assignedCitizens < removeAmount) {
        alert("テナントにそんなに国民がいません。");
        return;
      }
      setInventory(prev => ({ ...prev, [CITIZEN_ITEM_ID]: (prev[CITIZEN_ITEM_ID] || 0) + removeAmount }));
      setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, assignedCitizens: t.assignedCitizens - removeAmount } : t));
    }
  };

  const startTenantCollection = (tenantId: string) => {
    setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, profitCollectionStartTime: Date.now(), profitProgress: 0 } : t));
  };

  const collectTenantProfit = (tenantId: string) => {
    const tenant = tenants.find(t => t.id === tenantId);
    if (!tenant) return;
    
    const tenantCompanies = companies.filter(c => tenant.assignedCompanyIds.includes(c.instanceId));
    const totalMarketCap = tenantCompanies.reduce((sum, c) => sum + calculateCompanyMarketCap(c), 0);
    const citizenMultiplier = 1 + (tenant.assignedCitizens * TENANT_CITIZEN_BONUS_PERCENT);
    const profit = Math.floor(totalMarketCap * 0.1 * citizenMultiplier);

    setWallet(prev => ({ ...prev, amount: prev.amount + profit }));
    setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, profitCollectionStartTime: null, profitProgress: 0 } : t));
    alert(`${profit.toLocaleString()} NAM を徴収しました！\n(時価総額計: ${totalMarketCap.toLocaleString()}, 国民ボーナス: x${citizenMultiplier.toFixed(1)})`);
  };

  // --- Company Logic ---

  const buyCompany = (def: CompanyDef) => {
    if (wallet.amount < def.buyPrice) {
       alert("お金が足りません！");
       return;
    }
    setWallet(prev => ({ ...prev, amount: prev.amount - def.buyPrice }));
    const instanceCount = companies.filter(c => c.defId === def.id).length;
    
    const newCompany: CompanyInstance = {
      instanceId: generateId(),
      defId: def.id,
      name: `${def.name} #${instanceCount + 1}`,
      assignedTenantId: null,
      maxProducedAtOnce: 0,
      assignedCitizens: 0
    };
    setCompanies(prev => [...prev, newCompany]);
  };

  const produceProduct = (companyInstanceId: string, productId: string, isAll: boolean) => {
    const company = companies.find(c => c.instanceId === companyInstanceId);
    const product = PRODUCTS.find(p => p.id === productId);
    if (!company || !product) return;

    let maxPossible = Infinity;
    for (const [ingId, count] of Object.entries(product.ingredients)) {
      const owned = inventory[ingId] || 0;
      maxPossible = Math.min(maxPossible, Math.floor(owned / count));
    }

    if (maxPossible === 0) {
      alert("材料が足りません。");
      return;
    }

    const amountToMake = isAll ? maxPossible : 1;
    
    setInventory(prev => {
      const next = { ...prev };
      for (const [ingId, count] of Object.entries(product.ingredients)) {
        next[ingId] = (next[ingId] || 0) - (count * amountToMake);
      }
      next[productId] = (next[productId] || 0) + amountToMake;
      return next;
    });

    if (amountToMake > company.maxProducedAtOnce) {
      setCompanies(prev => prev.map(c => c.instanceId === companyInstanceId ? { ...c, maxProducedAtOnce: amountToMake } : c));
    }
  };

  const manageCompanyCitizens = (companyInstanceId: string, amount: number) => {
    const company = companies.find(c => c.instanceId === companyInstanceId);
    if (!company) return;

    if (amount > 0) {
      const available = inventory[CITIZEN_ITEM_ID] || 0;
      if (available < amount) {
        alert("国民が足りません。");
        return;
      }
      setInventory(prev => ({ ...prev, [CITIZEN_ITEM_ID]: prev[CITIZEN_ITEM_ID] - amount }));
      setCompanies(prev => prev.map(c => c.instanceId === companyInstanceId ? { ...c, assignedCitizens: c.assignedCitizens + amount } : c));
    } else {
      const removeAmount = Math.abs(amount);
      if (company.assignedCitizens < removeAmount) {
        alert("会社にそんなに国民がいません。");
        return;
      }
      setInventory(prev => ({ ...prev, [CITIZEN_ITEM_ID]: (prev[CITIZEN_ITEM_ID] || 0) + removeAmount }));
      setCompanies(prev => prev.map(c => c.instanceId === companyInstanceId ? { ...c, assignedCitizens: c.assignedCitizens - removeAmount } : c));
    }
  };

  // --- Mine & Blacksmith Logic ---

  const enterMine = () => {
    setMineStartTime(Date.now());
    setMineProgress(0);
  };

  const collectMinerals = () => {
    const gained: Inventory = {};
    for (let i = 0; i < MINE_YIELD_COUNT; i++) {
        const randomIndex = Math.floor(Math.random() * MINERALS.length);
        const mineral = MINERALS[randomIndex];
        gained[mineral.id] = (gained[mineral.id] || 0) + 1;
    }

    setInventory(prev => {
        const next = { ...prev };
        for(const [id, count] of Object.entries(gained)) {
            next[id] = (next[id] || 0) + count;
        }
        return next;
    });

    setMineStartTime(null);
    setMineProgress(0);
    setShowMineResult(gained); // Trigger modal
  };

  const craftWeapon = (weaponId: string) => {
      const weapon = WEAPONS.find(w => w.id === weaponId);
      if (!weapon) return;

      for (const [ingId, count] of Object.entries(weapon.ingredients)) {
          if ((inventory[ingId] || 0) < count) {
              alert("材料が足りません！");
              return;
          }
      }

      setInventory(prev => {
          const next = { ...prev };
          for (const [ingId, count] of Object.entries(weapon.ingredients)) {
              next[ingId] = next[ingId] - count;
          }
          next[weaponId] = (next[weaponId] || 0) + 1;
          return next;
      });

      alert(`${weapon.emoji} ${weapon.name}を作成しました！`);
  };

  // --- Recruitment Logic ---

  const recruitCitizen = () => {
      const now = Date.now();
      const requiredTimeSec = getActiveRecruitTime();
      
      // If never recruited or time passed
      if (recruitment.lastRecruitTime && (now - recruitment.lastRecruitTime) < requiredTimeSec * 1000) {
        alert("まだ斡旋の準備ができていません。");
        return;
      }

      const count = getRecruitCount(recruitment.levelCount);
      setInventory(prev => ({
        ...prev,
        [CITIZEN_ITEM_ID]: (prev[CITIZEN_ITEM_ID] || 0) + count
      }));
      setRecruitment(prev => ({
        ...prev,
        lastRecruitTime: now
      }));
      alert(`${count}人の国民を斡旋してもらいました！`);
  };

  const buyRecruitItem = (type: 'count' | 'speed') => {
      const cost = type === 'count' ? RECRUIT_ITEM_COUNT_COST : RECRUIT_ITEM_SPEED_COST;
      const available = inventory[CITIZEN_ITEM_ID] || 0;
      
      if (available < cost) {
        alert("国民が足りません！");
        return;
      }

      if (type === 'speed' && recruitment.levelSpeed >= MAX_SPEED_LEVEL) {
        alert("これ以上時間は短縮できません。");
        return;
      }

      setInventory(prev => ({ ...prev, [CITIZEN_ITEM_ID]: available - cost }));
      setRecruitment(prev => ({
        ...prev,
        levelCount: type === 'count' ? prev.levelCount + 1 : prev.levelCount,
        levelSpeed: type === 'speed' ? prev.levelSpeed + 1 : prev.levelSpeed,
      }));
  };

  // --- Country Logic Handlers ---

  const conquerCountry = (def: CountryDef) => {
    // Check weapon
    if ((inventory[def.requiredWeaponId] || 0) < def.requiredWeaponCount) {
      alert("武器が足りません。");
      return;
    }

    setInventory(prev => ({
       ...prev,
       [def.requiredWeaponId]: prev[def.requiredWeaponId] - def.requiredWeaponCount,
       [CITIZEN_ITEM_ID]: (prev[CITIZEN_ITEM_ID] || 0) + def.rewardCitizens
    }));

    const newCountry: CountryInstance = {
      defId: def.id,
      isConquered: true,
      ranks: { military: 1, economic: 1, political: 1 },
      status: 'IDLE',
      productionStartTime: null,
      productionProgress: 0
    };
    setCountries(prev => [...prev, newCountry]);
    alert(`${def.name}を征服しました！国民が${def.rewardCitizens}人増えました。`);
  };

  const startCountryProduction = (defId: string) => {
    setCountries(prev => prev.map(c => {
       if (c.defId === defId && c.status === 'IDLE') {
          return { ...c, status: 'PRODUCING', productionStartTime: Date.now(), productionProgress: 0 };
       }
       return c;
    }));
  };

  const collectCountryYield = (defId: string) => {
    const country = countries.find(c => c.defId === defId);
    if (!country) return;
    const def = COUNTRIES.find(d => d.id === defId);
    if (!def) return;

    const { specialtyCount, bondCount } = calculateYield(country.ranks);
    
    setInventory(prev => ({
       ...prev,
       [def.specialtyId]: (prev[def.specialtyId] || 0) + specialtyCount,
       [def.bondId]: (prev[def.bondId] || 0) + bondCount
    }));

    setCountries(prev => prev.map(c => {
       if (c.defId === defId) {
          return { ...c, status: 'IDLE', productionStartTime: null, productionProgress: 0 };
       }
       return c;
    }));
    
    alert("特産品と国債を回収しました！");
  };

  const upgradeCountryRank = (defId: string, type: 'military' | 'economic' | 'political') => {
    const country = countries.find(c => c.defId === defId);
    if (!country) return;
    const def = COUNTRIES.find(d => d.id === defId);
    if (!def) return;

    const currentLevel = country.ranks[type];
    if (currentLevel >= 10) return;

    const cost = getUpgradeCost(currentLevel);
    if ((inventory[def.bondId] || 0) < cost) {
       alert("国債が足りません。");
       return;
    }

    setInventory(prev => ({ ...prev, [def.bondId]: prev[def.bondId] - cost }));
    setCountries(prev => prev.map(c => {
       if (c.defId === defId) {
          return { ...c, ranks: { ...c.ranks, [type]: currentLevel + 1 } };
       }
       return c;
    }));
  };
  
  // --- Treasure Logic ---
  
  const buyTreasure = (def: TreasureDef) => {
      // Check wallet
      if (wallet.amount < def.priceNam) {
          alert("NAMが足りません。");
          return;
      }
      if (massCoin < def.priceMass) {
          alert("MASSコインが足りません。");
          return;
      }
      
      if (confirm(`本当に購入しますか？\n消費: ${def.priceNam.toLocaleString()} NAM, ${def.priceMass} MASS`)) {
          setWallet(prev => ({ ...prev, amount: prev.amount - def.priceNam }));
          setMassCoin(prev => prev - def.priceMass);
          setInventory(prev => ({ ...prev, [def.id]: 1 }));
          alert(`${def.name} を購入しました！図鑑に登録されます。`);
      }
  };

  // --- System Logic ---
  const handleExport = () => {
    const data = {
        wallet, inventory, facilities, itemStats,
        skillAllocations, recruitment, tenants, companies,
        countries, nations, activeNationId, massCoin,
        creatures, gmoItems,
        timestamp: Date.now()
    };
    setSaveString(JSON.stringify(data));
  };

  const handleCompress = async () => {
    if (!saveString) return;
    try {
        const stream = new Blob([saveString]).stream().pipeThrough(new CompressionStream('gzip'));
        const buffer = await new Response(stream).arrayBuffer();
        const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
        setSaveString(base64);
        alert("セーブデータを省略(圧縮)しました。");
    } catch (e) {
        console.error(e);
        alert("圧縮に失敗しました (ブラウザが対応していない可能性があります)");
    }
  };

  const handleLoad = async () => {
    if (!importString) return;
    try {
        let jsonStr = importString;
        // Check if it's likely compressed (doesn't start with {)
        if (!jsonStr.trim().startsWith('{')) {
            try {
                const binaryString = atob(jsonStr);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) { bytes[i] = binaryString.charCodeAt(i); }
                const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
                jsonStr = await new Response(stream).text();
            } catch (e) {
                console.warn("Decompression failed, trying raw parse");
            }
        }

        const data = JSON.parse(jsonStr);
        if (!data.wallet || !data.inventory) throw new Error("Invalid Save Data");

        // Restore state
        if (confirm("現在のデータを上書きしてロードしますか？")) {
            setWallet(data.wallet);
            setInventory(data.inventory);
            setFacilities(data.facilities || []);
            setItemStats(data.itemStats || {});
            setSkillAllocations(data.skillAllocations || {
                [SkillCategory.CROP_SPEED]: 0,
                [SkillCategory.MINE_SPEED]: 0,
                [SkillCategory.SELL_PRICE]: 0,
                [SkillCategory.FRAGMENT_RATE]: 0,
                [SkillCategory.RECRUIT_SPEED]: 0,
                [SkillCategory.TENANT_SPEED]: 0,
            });
            setRecruitment(data.recruitment || { lastRecruitTime: null, levelCount: 0, levelSpeed: 0 });
            setTenants(data.tenants || []);
            setCompanies(data.companies || []);
            setCountries(data.countries || []);
            setNations(data.nations || []);
            setActiveNationId(data.activeNationId || null);
            setMassCoin(data.massCoin || 0);
            setCreatures(data.creatures || []);
            setGmoItems(data.gmoItems || []);
            
            alert("セーブデータを読み込みました！");
            setImportString('');
        }
    } catch (e) {
        alert("読み込みに失敗しました。データが破損しているか形式が間違っています。");
        console.error(e);
    }
  };

  const copyToClipboard = () => {
      navigator.clipboard.writeText(saveString).then(() => {
          alert("クリップボードにコピーしました！");
      });
  };

  // --- Views ---

  const CreatureView = () => {
      const uniqueAvailableFoods = Array.from(new Set(CREATURES.map(c => c.foodItemId)));
      
      return (
          <div className="space-y-6">
              <PixelCard title="生物管理" color="bg-emerald-100">
                  {/* Bonus Display */}
                  <div className="bg-white border-4 border-black p-4 mb-4 flex items-center justify-between">
                      <div>
                          <div className="text-gray-500 text-xs font-bold">売却価格ボーナス (x{creaturePriceMultiplier.toFixed(3)})</div>
                          <div className="text-2xl font-bold text-green-600">
                             Unlocked: {unlockedCreatureCount} 匹
                          </div>
                          <div className="text-xs text-gray-400">
                              (アンロック数 / 8 + 1)倍
                          </div>
                      </div>
                      <Cat className="w-12 h-12 text-emerald-500" />
                  </div>

                  {/* Bulk Feed */}
                  <div className="bg-emerald-50 border-4 border-emerald-600 p-4 mb-6">
                      <h4 className="font-bold border-b border-emerald-400 pb-1 mb-2">まとめて育成</h4>
                      <div className="flex flex-wrap gap-2">
                          {uniqueAvailableFoods.map(foodId => {
                              const foodName = ITEMS.find(i => `${i.id}_harvested` === foodId)?.name || foodId;
                              const owned = inventory[foodId] || 0;
                              return (
                                  <PixelButton 
                                      key={foodId} 
                                      className="text-xs" 
                                      onClick={() => bulkFeedCreatures(foodId)}
                                      disabled={owned === 0}
                                  >
                                      {foodName}を与える ({owned})
                                  </PixelButton>
                              );
                          })}
                      </div>
                  </div>

                  {/* Owned Creatures List */}
                  <div className="space-y-4">
                      {creatures.map(creature => {
                          const def = CREATURES.find(c => c.id === creature.defId)!;
                          const progress = (creature.currentExp / FOOD_PER_LEVEL) * 100;
                          return (
                              <div key={creature.id} className="bg-white border-2 border-black p-3 relative">
                                  {creature.isUnlocked && (
                                      <div className="absolute top-2 right-2 text-yellow-500">
                                          <Crown className="w-6 h-6 animate-bounce" />
                                      </div>
                                  )}
                                  <div className="flex items-center gap-4">
                                      <div className="text-4xl bg-gray-100 p-2 rounded border border-gray-300">
                                          {def.emoji}
                                      </div>
                                      <div className="flex-1">
                                          <div className="font-bold flex justify-between">
                                              <span>{def.name}</span>
                                              <span className="text-emerald-700">Lv.{creature.level}</span>
                                          </div>
                                          <div className="text-xs text-gray-500 mb-1">
                                              好物: {ITEMS.find(i => `${i.id}_harvested` === def.foodItemId)?.name}
                                          </div>
                                          {!creature.isUnlocked ? (
                                              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                                                  <div className="h-full bg-green-500 transition-all" style={{width: `${progress}%`}}></div>
                                              </div>
                                          ) : (
                                              <div className="text-xs font-bold text-yellow-600 bg-yellow-100 px-2 py-0.5 inline-block rounded">
                                                  MAX (アンロック済み)
                                              </div>
                                          )}
                                      </div>
                                  </div>
                              </div>
                          );
                      })}
                      {creatures.length === 0 && <div className="text-center text-gray-400 py-4">生物を飼っていません。</div>}
                  </div>
              </PixelCard>

              {/* Shop */}
              <PixelCard title="ペットショップ" color="bg-emerald-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {CREATURES.filter(def => {
                          // Only show if no requirement OR requirement is met (item owned)
                          return !def.requiredItemId || (inventory[def.requiredItemId] || 0) > 0;
                      }).map(def => {
                          const ownedCount = creatures.filter(c => c.defId === def.id).length;
                          return (
                              <div key={def.id} className="bg-white border-4 border-black p-4">
                                  <div className="flex justify-between mb-2">
                                      <span className="text-3xl">{def.emoji}</span>
                                      <div className="text-right">
                                          <div className="font-bold text-lime-600">{def.priceMass} MASS</div>
                                          <div className="text-xs text-gray-500">所持: {ownedCount}/{CREATURE_LIMIT}</div>
                                      </div>
                                  </div>
                                  <h4 className="font-bold mb-2">{def.name}</h4>
                                  <div className="text-xs bg-gray-100 p-1 mb-2">
                                      エサ: {ITEMS.find(i => `${i.id}_harvested` === def.foodItemId)?.name}
                                  </div>
                                  <PixelButton 
                                      fullWidth 
                                      onClick={() => buyCreature(def.id)}
                                      disabled={ownedCount >= CREATURE_LIMIT}
                                  >
                                      購入する
                                  </PixelButton>
                              </div>
                          );
                      })}
                  </div>
              </PixelCard>
          </div>
      );
  };

  const ClickerView = () => {
      // Logic for multiplier
      const cropTypes = ITEMS.filter(i => (i.category === ItemCategory.CROP || i.category === ItemCategory.FISH || i.category === ItemCategory.LIVESTOCK) && (inventory[`${i.id}_harvested`] || 0) > 0).length;
      const specialtyTypes = SPECIALTIES.filter(s => (inventory[s.id] || 0) > 0).length;
      const productTypes = PRODUCTS.filter(p => (inventory[p.id] || 0) > 0).length;
      
      const rawMultiplier = (cropTypes * specialtyTypes * productTypes) / 50;
      const multiplier = Math.max(1, Math.floor(rawMultiplier * 100) / 100); // 2 decimal places display if needed, but logic says "50で割ったもの"
      
      const handleClick = () => {
          setMassCoin(prev => prev + multiplier);
      };

      return (
          <div className="space-y-6">
              <PixelCard title="マスクリッカー" color="bg-lime-100">
                  <div className="flex flex-col items-center justify-center p-8 bg-white border-4 border-black mb-4">
                      <button 
                          onClick={handleClick}
                          className="text-9xl transition-transform active:scale-90 hover:scale-105 filter drop-shadow-xl select-none"
                      >
                          🫑
                      </button>
                      <p className="mt-4 font-bold text-gray-500 text-sm">ピーマンをクリック！</p>
                  </div>
                  
                  <div className="bg-white border-4 border-black p-4">
                      <h4 className="font-bold border-b-2 border-gray-200 mb-2 pb-1">倍率計算表</h4>
                      <div className="grid grid-cols-3 gap-2 text-center text-sm mb-4">
                          <div className="bg-yellow-50 p-2 border border-yellow-200">
                              <div className="text-gray-500 text-xs">作物の種類数</div>
                              <div className="font-bold text-lg">{cropTypes}</div>
                          </div>
                          <div className="bg-purple-50 p-2 border border-purple-200">
                              <div className="text-gray-500 text-xs">特産品の種類数</div>
                              <div className="font-bold text-lg">{specialtyTypes}</div>
                          </div>
                          <div className="bg-blue-50 p-2 border border-blue-200">
                              <div className="text-gray-500 text-xs">商品の種類数</div>
                              <div className="font-bold text-lg">{productTypes}</div>
                          </div>
                      </div>
                      
                      <div className="bg-gray-100 p-3 text-center border-2 border-gray-300 font-mono text-xs md:text-sm">
                          ({cropTypes} × {specialtyTypes} × {productTypes}) ÷ 50 = 
                          <span className="text-xl font-bold text-red-600 ml-2">{multiplier.toFixed(2)}</span> 倍
                      </div>
                      <div className="text-center mt-2 text-xs text-gray-400">
                          ※ 倍率は1以下になりません
                      </div>
                  </div>
              </PixelCard>
          </div>
      );
  };
  
  const TreasureShopView = () => {
      return (
          <div className="space-y-6">
              <PixelCard title="お宝市場 (闇市)" color="bg-zinc-900">
                  <div className="text-center text-white mb-6 p-4 border border-zinc-700 bg-zinc-800">
                      <p className="text-sm">
                          古今東西の伝説的なお宝を取り扱っています。<br/>
                          購入には大量のNAMとMASSコインが必要です。
                      </p>
                  </div>
                  
                  <div className="space-y-8">
                      {TREASURES.map((treasure, index) => {
                          const isOwned = (inventory[treasure.id] || 0) > 0;
                          const prevTreasureId = index > 0 ? TREASURES[index-1].id : null;
                          const isPrevOwned = prevTreasureId ? (inventory[prevTreasureId] || 0) > 0 : true;
                          
                          if (!isPrevOwned) {
                              return (
                                  <div key={treasure.id} className="bg-zinc-800 border-4 border-zinc-950 p-4 text-center opacity-50 relative">
                                      <Lock className="w-12 h-12 text-zinc-600 mx-auto mb-2" />
                                      <h3 className="font-bold text-zinc-500">??? (Locked)</h3>
                                      <p className="text-xs text-zinc-600">前の商品を先に購入してください</p>
                                  </div>
                              )
                          }

                          return (
                              <div key={treasure.id} className="bg-zinc-100 border-4 border-black p-4 shadow-lg relative">
                                  {isOwned && (
                                      <div className="absolute top-2 right-2">
                                          <PixelBadge color="bg-green-500 text-white">購入済み</PixelBadge>
                                      </div>
                                  )}
                                  <div className="flex flex-col md:flex-row items-center gap-4">
                                      <div className="text-6xl bg-zinc-200 rounded-full p-4 border-4 border-zinc-300">
                                          {treasure.emoji}
                                      </div>
                                      <div className="flex-1 text-center md:text-left">
                                          <h3 className="text-2xl font-bold mb-1">{treasure.name}</h3>
                                          <p className="text-sm text-gray-600 mb-2">{treasure.description}</p>
                                          <div className="flex flex-col gap-1 text-sm font-bold bg-white p-2 border border-gray-300 inline-block md:block">
                                              <div className="text-blue-600">
                                                  {treasure.priceNam.toLocaleString()} NAM
                                              </div>
                                              <div className="text-lime-600">
                                                  {treasure.priceMass.toLocaleString()} MASS
                                              </div>
                                          </div>
                                      </div>
                                      <div className="w-full md:w-auto mt-4 md:mt-0">
                                          {isOwned ? (
                                              <PixelButton disabled variant="secondary" fullWidth className="opacity-50">
                                                  Sold Out
                                              </PixelButton>
                                          ) : (
                                              <PixelButton onClick={() => buyTreasure(treasure)} variant="warning" fullWidth className="py-3">
                                                  購入する
                                              </PixelButton>
                                          )}
                                      </div>
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </PixelCard>
          </div>
      )
  };

  const EncyclopediaView = () => {
      const ownedTreasures = TREASURES.filter(t => (inventory[t.id] || 0) > 0).length;
      
      // Get unique creatures unlocked (by defId)
      const unlockedCreatureDefs = Array.from(new Set(creatures.filter(c => c.isUnlocked).map(c => c.defId)));

      return (
          <div className="space-y-6">
              <PixelCard title="収集図鑑" color="bg-amber-200">
                   {/* Treasures */}
                   <div className="mb-6">
                       <h4 className="font-bold mb-2 border-b-2 border-amber-400 inline-block">お宝コレクション ({ownedTreasures}/{TREASURES.length})</h4>
                       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
                           {TREASURES.map(treasure => {
                               const isOwned = (inventory[treasure.id] || 0) > 0;
                               return (
                                   <div key={treasure.id} className={`aspect-square border-4 border-amber-900/50 p-2 flex flex-col items-center justify-center text-center ${isOwned ? 'bg-white' : 'bg-amber-900/10'}`}>
                                       {isOwned ? (
                                           <>
                                               <div className="text-4xl mb-2 filter drop-shadow-md animate-in zoom-in duration-300">{treasure.emoji}</div>
                                               <div className="font-bold text-xs md:text-sm">{treasure.name}</div>
                                           </>
                                       ) : (
                                           <>
                                               <div className="text-4xl mb-2 text-amber-900/20">?</div>
                                               <div className="font-bold text-xs md:text-sm text-amber-900/40">???</div>
                                           </>
                                       )}
                                   </div>
                               );
                           })}
                       </div>
                   </div>

                   {/* Creatures */}
                   <div>
                       <h4 className="font-bold mb-2 border-b-2 border-amber-400 inline-block">生物図鑑 ({unlockedCreatureDefs.length}/{CREATURES.length})</h4>
                       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
                           {CREATURES.map(creatureDef => {
                               const isUnlocked = unlockedCreatureDefs.includes(creatureDef.id);
                               return (
                                   <div key={creatureDef.id} className={`aspect-square border-4 border-emerald-900/50 p-2 flex flex-col items-center justify-center text-center ${isUnlocked ? 'bg-white' : 'bg-emerald-900/10'}`}>
                                       {isUnlocked ? (
                                           <>
                                               <div className="text-4xl mb-2 filter drop-shadow-md animate-in zoom-in duration-300">{creatureDef.emoji}</div>
                                               <div className="font-bold text-xs md:text-sm">{creatureDef.name}</div>
                                           </>
                                       ) : (
                                           <>
                                               <div className="text-4xl mb-2 text-emerald-900/20">?</div>
                                               <div className="font-bold text-xs md:text-sm text-emerald-900/40">???</div>
                                           </>
                                       )}
                                   </div>
                               );
                           })}
                       </div>
                   </div>
              </PixelCard>
          </div>
      )
  };

  const renderFacilityGroup = (type: FacilityType) => {
    const def = FACILITIES.find(f => f.type === type);
    if (!def) return null;
    
    const groupFacilities = facilities.filter(f => f.type === type);
    const isOpen = openCategories[type] || false;
    
    // Standard allowed items
    let allowed: (ItemDef | GMODef)[] = ITEMS.filter(i => def.allowedItems.includes(i.id));
    // GMO items compatible with this facility category
    const compatibleGmos = gmoItems.filter(g => g.compatibleCategory === def.category);
    allowed = [...allowed, ...compatibleGmos];

    return (
        <FacilityGroup 
            key={type}
            type={type}
            def={def}
            facilities={groupFacilities}
            isOpen={isOpen}
            onToggle={() => toggleCategory(type)}
            inventory={inventory}
            allowedItems={allowed}
            onPlant={plant}
            onPlantAll={plantAllInCategory}
            onHarvest={harvest}
            onUpgrade={upgradeFacility}
            onUpgradeAll={upgradeAllFacilities}
            calculateGrowthTime={calculateGrowthTime}
        />
    );
  };

  const FarmView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        {[FacilityType.FIELD, FacilityType.CENTER_PIVOT].map(t => renderFacilityGroup(t))}
        {[FacilityType.SHIP, FacilityType.LARGE_SHIP].map(t => renderFacilityGroup(t))}
        {[FacilityType.RANCH, FacilityType.FEEDLOT].map(t => renderFacilityGroup(t))}
      </div>
    </div>
  );

  const WarehouseView = () => {
    const renderCategory = (cat: ItemCategory, title: string, items: any[]) => {
       if (items.length === 0) return null;
       const isOpen = openCategories[cat];
       return (
         <PixelAccordion 
            key={cat} 
            title={title} 
            isOpen={isOpen} 
            onToggle={() => toggleCategory(cat)}
            color="bg-amber-100"
            icon={<Briefcase />}
         >
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                 {items.map(({def, count, idOverride}) => {
                     // Determine sell price
                     let sellPrice = 0;
                     let isSellable = true;
                     
                     if (cat === ItemCategory.PRODUCT || cat === ItemCategory.WEAPON) {
                        sellPrice = (def as any).sellPrice;
                     } else if (cat === ItemCategory.CITIZEN || cat === ItemCategory.TREASURE || cat === ItemCategory.MACHINE) {
                        isSellable = false;
                     } else if (cat === ItemCategory.MINERAL || cat === ItemCategory.SPECIALTY || cat === ItemCategory.BOND || cat === ItemCategory.GMO) {
                        sellPrice = (def as ItemDef).baseSellPrice;
                     } else {
                        const stats = itemStats[def.id] || INITIAL_STATS;
                        // Use the function that includes nationalism bonus
                        sellPrice = calculateSellPrice(def as ItemDef, stats);
                     }
                     
                     // If it's a direct sell price (Products, Weapons, Minerals), apply bonus manually here if not going through calculateSellPrice
                     // Note: calculateSellPrice already handles Skills/Nationalism for crops/GMO. We need to handle static items here.
                     if (activeNationBonuses[NationBonusType.INCREASE_SELL_PRICE] > 0 || skillAllocations[SkillCategory.SELL_PRICE] > 0 || creaturePriceMultiplier > 1) {
                         if (cat !== ItemCategory.CROP && cat !== ItemCategory.FISH && cat !== ItemCategory.LIVESTOCK && cat !== ItemCategory.GMO && isSellable) {
                             let totalBonus = activeNationBonuses[NationBonusType.INCREASE_SELL_PRICE] * BONUS_PER_TRAIT_PERCENT;
                             totalBonus += getSkillBonus(SkillCategory.SELL_PRICE, skillAllocations[SkillCategory.SELL_PRICE]);
                             sellPrice = Math.floor(sellPrice * (1 + totalBonus));

                             if (cat === ItemCategory.PRODUCT || cat === ItemCategory.SPECIALTY) {
                                sellPrice = Math.floor(sellPrice * creaturePriceMultiplier);
                             }
                         }
                     }
                     
                     const invId = idOverride || `${def.id}_harvested`;

                     return (
                         <PixelCard key={def.id} className="bg-white" title={`${def.emoji} ${def.name}`}>
                             <div className="flex justify-between items-center mb-2">
                                 <span className="text-gray-600">在庫:</span>
                                 <span className="text-xl font-bold">{count}</span>
                             </div>
                             {isSellable && (
                               <div className="flex justify-between items-center mb-4 text-sm text-green-700">
                                   <span>売却単価:</span>
                                   <span>{sellPrice.toLocaleString()} NAM</span>
                               </div>
                             )}
                             {isSellable ? (
                               <div className="grid grid-cols-2 gap-2">
                                   <PixelButton 
                                       variant="warning" 
                                       onClick={() => sell(invId, 10)}
                                       disabled={count < 10}
                                   >
                                       10個売る
                                   </PixelButton>
                                   <PixelButton 
                                       variant="success" 
                                       onClick={() => sellAll(invId)}
                                   >
                                       全部売る
                                   </PixelButton>
                               </div>
                             ) : (
                               <div className="text-center text-xs text-gray-500 py-2">売却不可</div>
                             )}
                         </PixelCard>
                     );
                 })}
             </div>
         </PixelAccordion>
       );
    };

    const getInventoryItems = (cat: ItemCategory) => {
       if (cat === ItemCategory.PRODUCT) {
         return PRODUCTS.map(p => ({ def: p, count: inventory[p.id] || 0, idOverride: p.id })).filter(i => i.count > 0);
       }
       if (cat === ItemCategory.WEAPON) {
         return WEAPONS.map(w => ({ def: w, count: inventory[w.id] || 0, idOverride: w.id })).filter(i => i.count > 0);
       }
       if (cat === ItemCategory.MINERAL) {
         return MINERALS.map(m => ({ def: m, count: inventory[m.id] || 0, idOverride: m.id })).filter(i => i.count > 0);
       }
       if (cat === ItemCategory.SPECIALTY) {
          return SPECIALTIES.map(s => ({ def: s, count: inventory[s.id] || 0, idOverride: s.id })).filter(i => i.count > 0);
       }
       if (cat === ItemCategory.BOND) {
          return BONDS.map(b => ({ def: b, count: inventory[b.id] || 0, idOverride: b.id })).filter(i => i.count > 0);
       }
       if (cat === ItemCategory.CITIZEN) {
         const count = inventory[CITIZEN_ITEM_ID] || 0;
         return count > 0 ? [{ def: CITIZEN_DEF, count, idOverride: CITIZEN_ITEM_ID }] : [];
       }
       if (cat === ItemCategory.TREASURE) {
         return TREASURES.map(t => ({ def: t, count: inventory[t.id] || 0, idOverride: t.id })).filter(i => i.count > 0);
       }
       if (cat === ItemCategory.GMO) {
         return gmoItems.map(g => ({ def: g, count: inventory[`${g.id}_harvested`] || 0 })).filter(i => i.count > 0);
       }
       return ITEMS.filter(i => i.category === cat).map(item => ({
           def: item,
           count: inventory[item.id] || 0 // Machine items are stored with key=ID, not key=ID_harvested
       })).filter(i => i.count > 0);
    };

    return (
        <div className="space-y-4">
            {renderCategory(ItemCategory.CROP, "作物 倉庫", getInventoryItems(ItemCategory.CROP))}
            {renderCategory(ItemCategory.GMO, "GMO 倉庫", getInventoryItems(ItemCategory.GMO))}
            {renderCategory(ItemCategory.FISH, "魚 倉庫", getInventoryItems(ItemCategory.FISH))}
            {renderCategory(ItemCategory.LIVESTOCK, "畜産 倉庫", getInventoryItems(ItemCategory.LIVESTOCK))}
            {renderCategory(ItemCategory.MINERAL, "鉱物 倉庫", getInventoryItems(ItemCategory.MINERAL))}
            {renderCategory(ItemCategory.PRODUCT, "製品 倉庫", getInventoryItems(ItemCategory.PRODUCT))}
            {renderCategory(ItemCategory.WEAPON, "武器 倉庫", getInventoryItems(ItemCategory.WEAPON))}
            {renderCategory(ItemCategory.SPECIALTY, "特産品 倉庫", getInventoryItems(ItemCategory.SPECIALTY))}
            {renderCategory(ItemCategory.BOND, "国債 倉庫", getInventoryItems(ItemCategory.BOND))}
            {renderCategory(ItemCategory.MACHINE, "貴重品・機械", getInventoryItems(ItemCategory.MACHINE))}
            {renderCategory(ItemCategory.CITIZEN, "国民", getInventoryItems(ItemCategory.CITIZEN))}
            {renderCategory(ItemCategory.TREASURE, "お宝", getInventoryItems(ItemCategory.TREASURE))}
            {Object.keys(inventory).length === 0 && <div className="text-center py-10 text-gray-500 font-bold">倉庫は空っぽです！</div>}
        </div>
    );
  };
  
  // Market View (Kept same)
  const MarketView = () => (
    <div className="space-y-6">
      <PixelCard title="種・稚魚・稚児 市場" color="bg-green-100">
        <div className="space-y-4">
           {[ItemCategory.CROP, ItemCategory.FISH, ItemCategory.LIVESTOCK, ItemCategory.MACHINE].map(cat => {
               // Only render categories that have items in the shop
               const categoryItems = ITEMS.filter(i => i.category === cat);
               if (categoryItems.length === 0) return null;

               return (
               <div key={cat} className="space-y-2">
                  <h4 className="font-bold border-b-2 border-green-800/20">{cat === ItemCategory.MACHINE ? '貴重品' : cat}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {categoryItems.map(item => (
                          <div key={item.id} className="border-2 border-black bg-white p-3 shadow-sm flex flex-col justify-between">
                              <div>
                                  <div className="flex justify-between items-start">
                                      <div className="flex items-center gap-2">
                                          <ItemIcon item={item} type="seed" size="text-2xl" />
                                          <span className="font-bold text-lg">{item.name}</span>
                                      </div>
                                      <PixelBadge color="bg-yellow-200">{item.buyPrice.toLocaleString()} NAM</PixelBadge>
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1">
                                      所持数: {inventory[item.id] || 0}
                                  </div>
                              </div>
                              <div className="mt-3 flex gap-2">
                                  {item.category === ItemCategory.MACHINE ? (
                                     <PixelButton className="flex-1 text-xs" onClick={() => buyItem(item, 1)} disabled={(inventory[item.id] || 0) > 0}>
                                        {(inventory[item.id] || 0) > 0 ? "購入済み" : "1個購入"}
                                     </PixelButton>
                                  ) : (
                                    <>
                                      <PixelButton className="flex-1 text-xs" onClick={() => buyItem(item, 10)}>10個</PixelButton>
                                      <PixelButton className="flex-1 text-xs" variant="secondary" onClick={() => buyItem(item, 1000)}>1000個</PixelButton>
                                    </>
                                  )}
                              </div>
                          </div>
                      ))}
                  </div>
               </div>
           )})}
        </div>
      </PixelCard>
      <PixelCard title="施設建設" color="bg-blue-100">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {FACILITIES.map(fac => {
                   const owned = facilities.filter(f => f.type === fac.type).length;
                   return (
                      <div key={fac.type} className="border-4 border-black bg-white p-4 shadow-[4px_4px_0_0_rgba(0,0,0,0.1)]">
                           <div className="flex justify-between items-start mb-2">
                               <div className="flex flex-col">
                                   <span className="font-bold text-lg">{fac.emoji} {fac.name}</span>
                                   <span className="text-xs text-gray-500">容量: {fac.baseCapacity} / 上限: 200棟</span>
                               </div>
                               <div className="text-right">
                                   <div className="text-blue-600 font-bold">{fac.buyPrice.toLocaleString()} NAM</div>
                                   <div className="text-xs font-bold">所持: {owned}</div>
                               </div>
                           </div>
                           <div className="flex gap-2 mt-4">
                              <PixelButton fullWidth onClick={() => buyFacility(fac, 1)}>1棟</PixelButton>
                              <PixelButton fullWidth variant="secondary" onClick={() => buyFacility(fac, 10)}>10棟</PixelButton>
                           </div>
                      </div>
                   );
               })}
           </div>
      </PixelCard>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-200 font-mono text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 border-b-4 border-blue-900 sticky top-0 z-50 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
           <div className="flex items-center gap-2">
              <span className="text-3xl animate-bounce">🌍</span>
              <div>
                  <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{textShadow: '2px 2px 0 #000'}}>Pixel World Tycoon</h1>
                  <div className="text-[10px] opacity-80">Build your empire pixel by pixel</div>
              </div>
           </div>

           <div className="flex flex-wrap items-center gap-4 bg-blue-800/50 p-2 rounded border border-blue-400">
               <div className="flex items-center gap-1">
                  <span className="text-yellow-300">💰</span>
                  <span className="font-bold text-lg md:text-xl">{wallet.amount.toLocaleString()}</span>
                  <span className="text-xs">NAM</span>
               </div>
               <div className="w-px h-6 bg-blue-400 hidden md:block"></div>
               <div className="flex items-center gap-1">
                  <span className="text-lime-300">🪙</span>
                  <span className="font-bold text-lg md:text-xl">{massCoin.toLocaleString()}</span>
                  <span className="text-xs">MASS</span>
               </div>
           </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 md:p-6">
         {/* Navigation */}
         <div className="mb-6 overflow-x-auto pb-4">
            <div className="flex gap-2 min-w-max bg-white p-2 border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,0.1)]">
               <NavButton active={activeTab === Tab.FARM} onClick={() => setActiveTab(Tab.FARM)} icon={<Tractor />} label="農場" />
               <NavButton active={activeTab === Tab.WAREHOUSE} onClick={() => setActiveTab(Tab.WAREHOUSE)} icon={<Briefcase />} label="倉庫" />
               <NavButton active={activeTab === Tab.MARKET} onClick={() => setActiveTab(Tab.MARKET)} icon={<Store />} label="市場" />
               <NavButton active={activeTab === Tab.LAB} onClick={() => setActiveTab(Tab.LAB)} icon={<TestTube />} label="研究所" />
               <NavButton active={activeTab === Tab.GMO} onClick={() => setActiveTab(Tab.GMO)} icon={<Dna />} label="GMO工場" />
               <NavButton active={activeTab === Tab.RUINS} onClick={() => setActiveTab(Tab.RUINS)} icon={<Pyramid />} label="遺跡" />
               <NavButton active={activeTab === Tab.TENANT} onClick={() => setActiveTab(Tab.TENANT)} icon={<Building />} label="テナント" />
               <NavButton active={activeTab === Tab.COMPANY} onClick={() => setActiveTab(Tab.COMPANY)} icon={<Factory />} label="企業" />
               <NavButton active={activeTab === Tab.MINE} onClick={() => setActiveTab(Tab.MINE)} icon={<Pickaxe />} label="鉱山" />
               <NavButton active={activeTab === Tab.COUNTRY} onClick={() => setActiveTab(Tab.COUNTRY)} icon={<Globe2 />} label="世界征服" />
               <NavButton active={activeTab === Tab.NATIONALISM} onClick={() => setActiveTab(Tab.NATIONALISM)} icon={<Flag />} label="国家" />
               <NavButton active={activeTab === Tab.RECRUIT} onClick={() => setActiveTab(Tab.RECRUIT)} icon={<UserPlus />} label="斡旋" />
               <NavButton active={activeTab === Tab.CLICKER} onClick={() => setActiveTab(Tab.CLICKER)} icon={<MousePointer2 />} label="クリッカー" />
               <NavButton active={activeTab === Tab.TREASURE} onClick={() => setActiveTab(Tab.TREASURE)} icon={<Gem />} label="闇市" />
               <NavButton active={activeTab === Tab.CREATURE} onClick={() => setActiveTab(Tab.CREATURE)} icon={<Cat />} label="生物" />
               <NavButton active={activeTab === Tab.ENCYCLOPEDIA} onClick={() => setActiveTab(Tab.ENCYCLOPEDIA)} icon={<Book />} label="図鑑" />
               <NavButton active={activeTab === Tab.RECORD} onClick={() => setActiveTab(Tab.RECORD)} icon={<ClipboardList />} label="記録" />
               <NavButton active={activeTab === Tab.SYSTEM} onClick={() => setActiveTab(Tab.SYSTEM)} icon={<Settings />} label="システム" />
            </div>
         </div>

         {/* Tab Content */}
         <div className="animate-in fade-in duration-300">
            {activeTab === Tab.FARM && <FarmView />}
            {activeTab === Tab.WAREHOUSE && <WarehouseView />}
            {activeTab === Tab.MARKET && <MarketView />}
            
            {activeTab === Tab.LAB && (
               <div className="space-y-6">
                   <PixelCard title="研究所 (品種改良)" color="bg-purple-100">
                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                           {ITEMS.filter(i => i.category === ItemCategory.CROP || i.category === ItemCategory.FISH || i.category === ItemCategory.LIVESTOCK).map(item => {
                               const stats = itemStats[item.id] || INITIAL_STATS;
                               const isMaxed = stats.taste >= 5 && stats.longevity >= 5 && stats.looks >= 5;
                               
                               return (
                                   <div key={item.id} className="bg-white border-2 border-black p-3 relative overflow-hidden">
                                       {isMaxed && <div className="absolute top-0 right-0 bg-yellow-400 text-xs font-bold px-2 py-1 rotate-12 translate-x-2 translate-y-[-5px]">COMPLETE</div>}
                                       <div className="flex items-center gap-2 mb-2">
                                           <span className="text-2xl">{item.emoji}</span>
                                           <span className="font-bold">{item.name}</span>
                                       </div>
                                       <div className="space-y-1 text-xs mb-3">
                                           <div className="flex justify-between"><span>味:</span> <span className="font-bold">{'★'.repeat(stats.taste)}{'☆'.repeat(5-stats.taste)}</span></div>
                                           <div className="flex justify-between"><span>日持ち:</span> <span className="font-bold">{'★'.repeat(stats.longevity)}{'☆'.repeat(5-stats.longevity)}</span></div>
                                           <div className="flex justify-between"><span>外見:</span> <span className="font-bold">{'★'.repeat(stats.looks)}{'☆'.repeat(5-stats.looks)}</span></div>
                                       </div>
                                       <PixelButton 
                                          fullWidth 
                                          onClick={() => conductResearch(item.id)} 
                                          className="text-xs"
                                          disabled={isMaxed}
                                       >
                                          研究する (収穫物30個)
                                       </PixelButton>
                                   </div>
                               );
                           })}
                       </div>
                   </PixelCard>
                   
                   <PixelCard title="スキルツリー" color="bg-orange-100">
                       <div className="flex justify-between items-center mb-4 bg-white border-2 border-orange-200 p-2">
                           <div className="text-sm">
                               <span>使用済み: {usedSkillPoints} pt</span> / <span className="font-bold">獲得済み: {totalSkillPoints} pt</span>
                           </div>
                           <div className="text-sm font-bold text-blue-600">
                               残り: {availableSkillPoints} pt
                           </div>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {Object.values(SkillCategory).map(cat => {
                               const current = skillAllocations[cat];
                               const bonus = getSkillBonus(cat, current);
                               const label = SKILL_LABELS[cat];
                               
                               return (
                                   <div key={cat} className="bg-white border-2 border-black p-3">
                                       <div className="font-bold text-sm mb-1">{label}</div>
                                       <div className="text-xs text-gray-500 mb-2">現在のボーナス: <span className="font-bold text-orange-600">{(bonus*100).toFixed(0)}%</span></div>
                                       <div className="flex justify-between items-center bg-gray-100 p-2 rounded mb-2">
                                           <span className="text-xs font-bold">Lv.{current/10}</span>
                                           <div className="h-2 flex-1 mx-2 bg-gray-300 rounded overflow-hidden">
                                               <div className="h-full bg-orange-500" style={{width: `${Math.min(100, current)}%`}}></div>
                                           </div>
                                       </div>
                                       <PixelButton 
                                           fullWidth 
                                           onClick={() => allocateSkillPoints(cat)}
                                           disabled={availableSkillPoints < 10}
                                           className="text-xs"
                                       >
                                           強化 (+10pt)
                                       </PixelButton>
                                   </div>
                               );
                           })}
                       </div>
                       <div className="mt-4 text-right">
                           <PixelButton variant="danger" onClick={resetSkills} className="text-xs">
                               スキルリセット ({SKILL_RESET_COST.toLocaleString()} NAM)
                           </PixelButton>
                       </div>
                   </PixelCard>
               </div>
            )}

            {activeTab === Tab.GMO && (
                <GmoTab 
                    inventory={inventory} 
                    gmoItems={gmoItems}
                    onSynthesize={handleSynthesizeGMO}
                    onDelete={handleDeleteGMO}
                    onBuy={buyItem}
                />
            )}

            {activeTab === Tab.RUINS && (
                <div className="space-y-6">
                    <PixelCard title="遺跡発掘と復元" color="bg-amber-100">
                        {/* Fragments */}
                        <div className="bg-white border-4 border-black p-4 mb-4">
                            <h4 className="font-bold border-b-2 border-gray-200 mb-2 flex items-center gap-2">
                               <Pickaxe className="w-4 h-4" /> 破片の交換
                            </h4>
                            <div className="text-xs text-gray-500 mb-2">収穫時に稀に手に入る「なにかの破片」を特定の遺跡の破片と交換します。</div>
                            
                            <div className="flex items-center gap-4 mb-4 bg-gray-100 p-2 rounded">
                                <span className="text-2xl">🧩</span>
                                <div className="flex-1">
                                    <div className="font-bold">なにかの破片</div>
                                    <div className="text-xs">所持: {inventory[GENERIC_FRAGMENT_ID] || 0} 個</div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {FRAGMENTS.map(frag => (
                                    <div key={frag.id} className="flex justify-between items-center border p-2 bg-gray-50">
                                        <div className="flex items-center gap-2">
                                            <span>{frag.emoji}</span>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold">{frag.name}</span>
                                                <span className="text-[10px] text-gray-400">所持: {inventory[frag.id] || 0}</span>
                                            </div>
                                        </div>
                                        <PixelButton 
                                            className="text-xs py-1" 
                                            onClick={() => exchangeFragment(frag.id)}
                                            disabled={(inventory[GENERIC_FRAGMENT_ID] || 0) < 1}
                                        >
                                            交換 (1個)
                                        </PixelButton>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Ruins Construction */}
                        <div className="bg-white border-4 border-black p-4">
                            <h4 className="font-bold border-b-2 border-gray-200 mb-2 flex items-center gap-2">
                               <Pyramid className="w-4 h-4" /> 遺跡の復元
                            </h4>
                            <div className="grid grid-cols-1 gap-4">
                                {RUINS.map(ruin => {
                                    const ownedFragments = inventory[ruin.fragmentId] || 0;
                                    const isBuilt = (inventory[ruin.id] || 0) > 0;
                                    
                                    return (
                                        <div key={ruin.id} className={`border-2 border-black p-3 relative ${isBuilt ? 'bg-amber-50' : 'bg-gray-100'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-3xl">{ruin.emoji}</span>
                                                    <div>
                                                        <h5 className="font-bold">{ruin.name}</h5>
                                                        <p className="text-xs text-gray-500">{ruin.description}</p>
                                                    </div>
                                                </div>
                                                {isBuilt && <PixelBadge color="bg-green-500 text-white">復元済み</PixelBadge>}
                                            </div>
                                            
                                            {!isBuilt ? (
                                                <div className="mt-2">
                                                    <div className="text-xs mb-1">必要な破片: {ownedFragments} / {FRAGMENTS_TO_BUILD_RUIN}</div>
                                                    <div className="w-full bg-gray-300 h-2 rounded-full overflow-hidden mb-2">
                                                        <div className="h-full bg-amber-500" style={{width: `${Math.min(100, (ownedFragments/FRAGMENTS_TO_BUILD_RUIN)*100)}%`}}></div>
                                                    </div>
                                                    <PixelButton 
                                                        fullWidth 
                                                        onClick={() => buildRuin(ruin.id)}
                                                        disabled={ownedFragments < FRAGMENTS_TO_BUILD_RUIN}
                                                    >
                                                        復元する
                                                    </PixelButton>
                                                </div>
                                            ) : (
                                                <div className="text-xs text-green-700 font-bold mt-2">
                                                    観光収入が発生中...
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </PixelCard>

                    <PixelCard title="観光収入" color="bg-yellow-100">
                        <div className="text-center p-4">
                            <div className="text-xs text-gray-500 mb-2">復元した遺跡から定期収入を得られます。</div>
                            <div className="text-3xl font-bold mb-4">
                                {RUINS.filter(r => (inventory[r.id] || 0) > 0).length * PROFIT_PER_RUIN} NAM / 回
                            </div>
                            
                            {ruinProfitStartTime ? (
                                <div className="w-full bg-gray-200 h-6 rounded-full overflow-hidden border-2 border-gray-400 relative">
                                    <div 
                                        className="h-full bg-yellow-400 transition-all duration-1000 flex items-center justify-center text-xs font-bold text-yellow-900"
                                        style={{width: `${(ruinProfitProgress / PROFIT_COLLECTION_TIME_SEC) * 100}%`}}
                                    >
                                    </div>
                                    <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                                        集金中... {Math.floor((PROFIT_COLLECTION_TIME_SEC - ruinProfitProgress)/60)}分
                                    </div>
                                </div>
                            ) : (
                                <PixelButton fullWidth onClick={startProfitCollection} disabled={RUINS.filter(r => (inventory[r.id] || 0) > 0).length === 0}>
                                    集金を開始する
                                </PixelButton>
                            )}
                            
                            {ruinProfitStartTime && ruinProfitProgress >= PROFIT_COLLECTION_TIME_SEC && (
                                <div className="mt-4 animate-bounce">
                                    <PixelButton fullWidth variant="warning" onClick={claimProfit}>
                                        💰 収益を受け取る
                                    </PixelButton>
                                </div>
                            )}
                        </div>
                    </PixelCard>
                </div>
            )}

            {activeTab === Tab.TENANT && (
                <div className="space-y-6">
                    <PixelCard title="テナント管理" color="bg-blue-100">
                        <div className="flex justify-between items-center bg-white border-4 border-black p-4 mb-4">
                            <div>
                                <h3 className="font-bold text-lg">新規テナント建設</h3>
                                <p className="text-xs text-gray-500">1棟につき5社まで入居可能</p>
                            </div>
                            <div>
                                <div className="text-blue-600 font-bold mb-1">{TENANT_BUY_PRICE.toLocaleString()} NAM</div>
                                <PixelButton onClick={buyTenant}>建設する</PixelButton>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {tenants.map(tenant => {
                                const occupied = tenant.assignedCompanyIds.length;
                                const tenantCompanies = companies.filter(c => tenant.assignedCompanyIds.includes(c.instanceId));
                                const totalMarketCap = tenantCompanies.reduce((sum, c) => sum + calculateCompanyMarketCap(c), 0);
                                const profit = Math.floor(totalMarketCap * 0.1 * (1 + tenant.assignedCitizens * TENANT_CITIZEN_BONUS_PERCENT));
                                const isCollecting = tenant.profitCollectionStartTime !== null;
                                const isReady = isCollecting && tenant.profitProgress >= TENANT_PROFIT_TIME_SEC;
                                const progressPercent = (tenant.profitProgress / TENANT_PROFIT_TIME_SEC) * 100;

                                return (
                                    <div key={tenant.id} className="border-4 border-black bg-white p-4">
                                        <div className="flex justify-between items-start border-b-2 border-gray-200 pb-2 mb-2">
                                            <h4 className="font-bold flex items-center gap-2"><Building /> {tenant.name}</h4>
                                            <div className="text-xs bg-gray-100 px-2 py-1 rounded">
                                                入居: {occupied} / {TENANT_MAX_COMPANIES}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            {/* Info */}
                                            <div className="bg-gray-50 p-2 text-xs space-y-1">
                                                <div className="flex justify-between"><span>入居企業時価総額計:</span> <span className="font-bold">{totalMarketCap.toLocaleString()} NAM</span></div>
                                                <div className="flex justify-between"><span>予想収益 (10%):</span> <span className="font-bold text-blue-600">{Math.floor(totalMarketCap * 0.1).toLocaleString()} NAM</span></div>
                                                <div className="flex justify-between items-center border-t border-gray-200 pt-1 mt-1">
                                                    <span>配属国民: {tenant.assignedCitizens}人</span>
                                                    <div className="flex gap-1">
                                                        <button onClick={() => manageTenantCitizens(tenant.id, -1)} className="px-1 bg-red-100 text-red-600 font-bold">-</button>
                                                        <button onClick={() => manageTenantCitizens(tenant.id, 1)} className="px-1 bg-blue-100 text-blue-600 font-bold">+</button>
                                                    </div>
                                                </div>
                                                <div className="text-right text-gray-400">ボーナス: x{(1 + tenant.assignedCitizens * TENANT_CITIZEN_BONUS_PERCENT).toFixed(1)}</div>
                                            </div>

                                            {/* Action */}
                                            <div className="flex flex-col justify-center">
                                                {!isCollecting && (
                                                    <PixelButton fullWidth onClick={() => startTenantCollection(tenant.id)} disabled={occupied === 0}>
                                                        徴収開始
                                                    </PixelButton>
                                                )}
                                                {isCollecting && !isReady && (
                                                    <div className="w-full bg-gray-200 h-8 border border-gray-400 relative">
                                                        <div className="h-full bg-blue-400 transition-all duration-1000" style={{width: `${progressPercent}%`}}></div>
                                                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white drop-shadow-md">
                                                            徴収中...
                                                        </div>
                                                    </div>
                                                )}
                                                {isReady && (
                                                    <PixelButton fullWidth variant="warning" onClick={() => collectTenantProfit(tenant.id)} className="animate-pulse">
                                                        💰 {profit.toLocaleString()} NAM 受取
                                                    </PixelButton>
                                                )}
                                            </div>
                                        </div>

                                        {/* Company Assignment UI could be complex, simplifying for now */}
                                        <div className="text-xs text-gray-500">
                                            <div className="font-bold mb-1">入居企業:</div>
                                            {tenantCompanies.length > 0 ? (
                                                <ul className="list-disc list-inside">
                                                    {tenantCompanies.map(c => <li key={c.instanceId}>{c.name} (時価: {calculateCompanyMarketCap(c).toLocaleString()})</li>)}
                                                </ul>
                                            ) : <div>なし</div>}
                                            {occupied < TENANT_MAX_COMPANIES && (
                                                <div className="mt-2">
                                                    <select 
                                                        className="w-full border border-gray-300 p-1"
                                                        onChange={(e) => {
                                                            if (e.target.value) assignCompanyToTenant(tenant.id, e.target.value);
                                                        }}
                                                        value=""
                                                    >
                                                        <option value="">企業を入居させる...</option>
                                                        {companies.filter(c => !c.assignedTenantId).map(c => (
                                                            <option key={c.instanceId} value={c.instanceId}>{c.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                            {tenants.length === 0 && <div className="text-center py-4 text-gray-500">テナントがありません。</div>}
                        </div>
                    </PixelCard>
                </div>
            )}

            {activeTab === Tab.COMPANY && (
                <div className="space-y-6">
                    <PixelCard title="企業買収・経営" color="bg-indigo-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            {COMPANIES.map(def => (
                                <div key={def.id} className="bg-white border-4 border-black p-4 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-3xl">{def.emoji}</span>
                                            <h4 className="font-bold text-lg">{def.name}</h4>
                                        </div>
                                        <p className="text-xs text-gray-600 mb-2">{def.description}</p>
                                        <div className="text-indigo-600 font-bold mb-4">{def.buyPrice.toLocaleString()} NAM</div>
                                    </div>
                                    <PixelButton onClick={() => buyCompany(def)}>買収する</PixelButton>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-4">
                            <h4 className="font-bold border-b-2 border-indigo-200 mb-2">傘下企業一覧</h4>
                            {companies.map(company => {
                                const def = COMPANIES.find(c => c.id === company.defId)!;
                                const marketCap = calculateCompanyMarketCap(company);
                                
                                return (
                                    <div key={company.instanceId} className="bg-white border-2 border-black p-3 shadow-sm">
                                        <div className="flex justify-between items-start mb-2 border-b border-gray-100 pb-1">
                                            <div className="flex items-center gap-2">
                                                <Factory className="w-4 h-4 text-gray-500" />
                                                <span className="font-bold">{company.name}</span>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-xs text-gray-500">時価総額</div>
                                                <div className="font-bold text-indigo-700">{marketCap.toLocaleString()} NAM</div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="bg-gray-50 p-2 text-xs">
                                                <div className="mb-2">
                                                    <span className="font-bold">最大生産記録:</span> {company.maxProducedAtOnce} 個
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span>従業員(国民): {company.assignedCitizens}人</span>
                                                    <div className="flex gap-1">
                                                        <button onClick={() => manageCompanyCitizens(company.instanceId, -1)} className="px-1 bg-red-100 text-red-600">-</button>
                                                        <button onClick={() => manageCompanyCitizens(company.instanceId, 1)} className="px-1 bg-blue-100 text-blue-600">+</button>
                                                    </div>
                                                </div>
                                                <div className="text-[10px] text-gray-400 mt-1">※従業員1人につき時価総額+{MARKET_CAP_PER_CITIZEN.toLocaleString()}</div>
                                            </div>
                                            
                                            <div className="space-y-1">
                                                <div className="text-xs font-bold mb-1">製品製造</div>
                                                {def.productIds.map(pid => {
                                                    const product = PRODUCTS.find(p => p.id === pid)!;
                                                    return (
                                                        <div key={pid} className="flex justify-between items-center bg-indigo-50 p-1 px-2 rounded">
                                                            <span className="text-xs">{product.emoji} {product.name}</span>
                                                            <div className="flex gap-1">
                                                                <button onClick={() => produceProduct(company.instanceId, pid, false)} className="bg-white border border-indigo-300 text-[10px] px-1 hover:bg-indigo-100">1個</button>
                                                                <button onClick={() => produceProduct(company.instanceId, pid, true)} className="bg-white border border-indigo-300 text-[10px] px-1 hover:bg-indigo-100">最大</button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {companies.length === 0 && <div className="text-center text-gray-400 text-sm">企業を保有していません。</div>}
                        </div>
                    </PixelCard>
                </div>
            )}

            {activeTab === Tab.MINE && (
                <div className="space-y-6">
                    <PixelCard title="鉱山採掘" color="bg-stone-200">
                        <div className="text-center p-6 bg-stone-100 border-4 border-black mb-4">
                            <Pickaxe className="w-12 h-12 mx-auto mb-2 text-stone-600" />
                            <p className="text-sm text-gray-600 mb-4">鉱山に入って鉱石を採掘します。<br/>レアな鉱石が見つかるかも？</p>
                            
                            {!mineStartTime ? (
                                <PixelButton onClick={enterMine} className="text-lg px-8">
                                    ⛏️ 採掘に向かう
                                </PixelButton>
                            ) : (
                                <div className="w-full max-w-md mx-auto">
                                    <div className="w-full bg-gray-300 h-6 rounded-full overflow-hidden border-2 border-gray-500 relative mb-2">
                                        <div className="h-full bg-stone-500 transition-all duration-1000" style={{width: `${(mineProgress / MINE_COLLECTION_TIME_SEC) * 100}%`}}></div>
                                    </div>
                                    <div className="text-xs font-bold text-stone-700 mb-4">
                                        採掘中... あと{Math.ceil((MINE_COLLECTION_TIME_SEC - mineProgress)/60)}分
                                    </div>
                                    {mineProgress >= MINE_COLLECTION_TIME_SEC && (
                                        <PixelButton variant="warning" onClick={collectMinerals} className="animate-bounce">
                                            💎 成果を確認する
                                        </PixelButton>
                                    )}
                                </div>
                            )}
                        </div>
                    </PixelCard>
                    
                    <PixelCard title="鍛冶屋 (武器作成)" color="bg-red-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {WEAPONS.map(weapon => (
                                <div key={weapon.id} className="bg-white border-2 border-black p-3">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-2xl">{weapon.emoji}</span>
                                        <span className="font-bold">{weapon.name}</span>
                                    </div>
                                    <div className="text-xs bg-gray-50 p-2 mb-2 border border-gray-200">
                                        <div className="font-bold mb-1">必要素材:</div>
                                        {Object.entries(weapon.ingredients).map(([ingId, count]) => {
                                            const mineral = MINERALS.find(m => m.id === ingId);
                                            const owned = inventory[ingId] || 0;
                                            return (
                                                <div key={ingId} className="flex justify-between">
                                                    <span>{mineral?.name}</span>
                                                    <span className={owned >= count ? 'text-green-600' : 'text-red-600'}>
                                                        {owned} / {count}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <PixelButton fullWidth onClick={() => craftWeapon(weapon.id)} className="text-xs">
                                        <Hammer className="w-3 h-3 mr-1 inline" /> 作成する
                                    </PixelButton>
                                </div>
                            ))}
                        </div>
                    </PixelCard>
                </div>
            )}

            {activeTab === Tab.COUNTRY && (
                <CountryTab 
                   countries={countries}
                   inventory={inventory}
                   onConquer={conquerCountry}
                   onStartProduction={startCountryProduction}
                   onCollect={collectCountryYield}
                   onUpgrade={upgradeCountryRank}
                />
            )}

            {activeTab === Tab.NATIONALISM && (
                <NationalismTab 
                   nations={nations}
                   activeNationId={activeNationId}
                   onBuyNation={buyNation}
                   onRerollTrait={rerollTrait}
                   onConfirmNation={confirmNation}
                   onActivateNation={activateNation}
                />
            )}

            {activeTab === Tab.RECRUIT && (
                <div className="space-y-6">
                    <PixelCard title="国民斡旋所" color="bg-cyan-100">
                        <div className="bg-white border-4 border-black p-6 text-center">
                             <div className="mb-4">
                                 <Users className="w-16 h-16 mx-auto text-cyan-600 mb-2" />
                                 <h3 className="text-xl font-bold">新たな国民を迎え入れる</h3>
                                 <p className="text-sm text-gray-500">
                                     時間経過で国民を増やせます。アイテムを使って効率を上げましょう。
                                 </p>
                             </div>
                             
                             <div className="bg-cyan-50 p-4 border-2 border-cyan-200 rounded-lg max-w-md mx-auto mb-6">
                                 <div className="flex justify-between items-center mb-2">
                                     <span className="font-bold text-gray-700">獲得人数:</span>
                                     <span className="text-2xl font-bold text-cyan-700">{getRecruitCount(recruitment.levelCount)} 人</span>
                                 </div>
                                 <div className="flex justify-between items-center mb-2">
                                     <span className="font-bold text-gray-700">必要時間:</span>
                                     <span className="text-xl font-bold text-cyan-700">{Math.floor(getActiveRecruitTime() / 60)} 分</span>
                                 </div>
                                 <div className="text-xs text-gray-400 text-right">
                                     (基本: {Math.floor(getRecruitTime(recruitment.levelSpeed)/60)}分 - スキル短縮)
                                 </div>
                             </div>

                             <PixelButton 
                                onClick={recruitCitizen} 
                                className="text-lg px-8 py-3"
                                disabled={recruitment.lastRecruitTime !== null && (Date.now() - recruitment.lastRecruitTime) < getActiveRecruitTime() * 1000}
                             >
                                 {recruitment.lastRecruitTime !== null && (Date.now() - recruitment.lastRecruitTime) < getActiveRecruitTime() * 1000
                                    ? `準備中... (あと ${Math.ceil((getActiveRecruitTime() * 1000 - (Date.now() - recruitment.lastRecruitTime)) / 60000)}分)`
                                    : "🤝 国民を斡旋してもらう"
                                 }
                             </PixelButton>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                             <div className="bg-white border-2 border-black p-4">
                                 <h4 className="font-bold mb-2 flex items-center gap-2"><ArrowUpCircle className="text-green-500" /> 斡旋人数強化</h4>
                                 <p className="text-xs text-gray-500 mb-2">1回あたりの斡旋人数を +1 します。</p>
                                 <div className="flex justify-between items-center mt-2">
                                     <span className="text-xs font-bold text-red-500">コスト: 国民 {RECRUIT_ITEM_COUNT_COST}人</span>
                                     <PixelButton className="text-xs" onClick={() => buyRecruitItem('count')}>強化する</PixelButton>
                                 </div>
                                 <div className="text-right text-xs mt-1 text-gray-400">Lv.{recruitment.levelCount}</div>
                             </div>
                             
                             <div className="bg-white border-2 border-black p-4">
                                 <h4 className="font-bold mb-2 flex items-center gap-2"><Clock className="text-blue-500" /> 斡旋速度強化</h4>
                                 <p className="text-xs text-gray-500 mb-2">待ち時間を 1時間 短縮します。(最低1時間)</p>
                                 <div className="flex justify-between items-center mt-2">
                                     <span className="text-xs font-bold text-red-500">コスト: 国民 {RECRUIT_ITEM_SPEED_COST}人</span>
                                     <PixelButton className="text-xs" onClick={() => buyRecruitItem('speed')} disabled={recruitment.levelSpeed >= MAX_SPEED_LEVEL}>
                                         {recruitment.levelSpeed >= MAX_SPEED_LEVEL ? "MAX" : "強化する"}
                                     </PixelButton>
                                 </div>
                                 <div className="text-right text-xs mt-1 text-gray-400">Lv.{recruitment.levelSpeed}</div>
                             </div>
                        </div>
                    </PixelCard>
                </div>
            )}
            
            {activeTab === Tab.CLICKER && <ClickerView />}
            
            {activeTab === Tab.TREASURE && <TreasureShopView />}
            
            {activeTab === Tab.CREATURE && <CreatureView />}

            {activeTab === Tab.ENCYCLOPEDIA && <EncyclopediaView />}

            {activeTab === Tab.RECORD && <RecordTab 
                facilities={facilities}
                inventory={inventory}
                itemStats={itemStats}
                tenants={tenants}
                companies={companies}
                countries={countries}
                creatures={creatures}
                gmoItems={gmoItems}
            />}

            {activeTab === Tab.SYSTEM && (
                <div className="space-y-6">
                    <PixelCard title="システム設定" color="bg-gray-300">
                        <div className="space-y-4">
                            <div className="bg-white p-4 border-2 border-black">
                                <h4 className="font-bold mb-2 flex items-center gap-2"><Save /> セーブデータ出力 (Export)</h4>
                                <textarea 
                                    className="w-full h-24 border border-gray-300 p-2 text-xs font-mono mb-2"
                                    readOnly
                                    value={saveString}
                                    placeholder="「データ作成」ボタンを押すとここにセーブデータが表示されます"
                                />
                                <div className="flex gap-2">
                                    <PixelButton onClick={handleExport} className="text-xs">データ作成</PixelButton>
                                    <PixelButton onClick={handleCompress} className="text-xs" variant="secondary" disabled={!saveString}>圧縮する</PixelButton>
                                    <PixelButton onClick={copyToClipboard} className="text-xs" variant="success" disabled={!saveString}><Copy className="w-3 h-3 mr-1 inline"/>コピー</PixelButton>
                                </div>
                            </div>

                            <div className="bg-white p-4 border-2 border-black">
                                <h4 className="font-bold mb-2 flex items-center gap-2"><Download /> セーブデータ読込 (Import)</h4>
                                <textarea 
                                    className="w-full h-24 border border-gray-300 p-2 text-xs font-mono mb-2"
                                    value={importString}
                                    onChange={(e) => setImportString(e.target.value)}
                                    placeholder="ここにセーブデータを貼り付けてください"
                                />
                                <PixelButton onClick={handleLoad} className="text-xs" variant="danger">
                                    データを読み込んで上書き
                                </PixelButton>
                            </div>
                        </div>
                    </PixelCard>
                </div>
            )}
         </div>
      </main>

      {/* Modal / Overlay (If needed for Mine Results etc) */}
      {showMineResult && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] animate-in fade-in duration-200">
              <div className="bg-white border-4 border-black p-6 max-w-sm w-full shadow-2xl transform scale-100">
                  <h3 className="text-xl font-bold mb-4 text-center border-b-4 border-gray-200 pb-2">⛏️ 採掘成果</h3>
                  <div className="grid grid-cols-2 gap-2 mb-6">
                      {Object.entries(showMineResult).map(([id, count]) => {
                          const item = MINERALS.find(m => m.id === id);
                          if(!item) return null;
                          return (
                              <div key={id} className="flex justify-between items-center bg-gray-100 p-2 border border-gray-300">
                                  <span>{item.emoji} {item.name}</span>
                                  <span className="font-bold">x{count}</span>
                              </div>
                          );
                      })}
                  </div>
                  <PixelButton fullWidth onClick={() => setShowMineResult(null)}>
                      閉じる
                  </PixelButton>
              </div>
          </div>
      )}
    </div>
  );
}
