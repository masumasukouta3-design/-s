import React, { useMemo } from 'react';
import { PixelCard } from './PixelComponents';
import { 
  FacilityInstance, 
  Inventory, 
  ItemStats, 
  TenantInstance, 
  CompanyInstance, 
  CountryInstance, 
  CreatureInstance, 
  GMODef, 
  ItemCategory
} from '../types';
import { ITEMS, FACILITIES } from '../constants';
import { RUINS } from '../ruinsData';
import { TREASURES } from '../treasureData';
import { CITIZEN_ITEM_ID } from '../companyData';
import { PRODUCTS } from '../productData';
import { SPECIALTIES } from '../countryData';
import { ClipboardList, Trophy } from 'lucide-react';

interface RecordTabProps {
  facilities: FacilityInstance[];
  inventory: Inventory;
  itemStats: Record<string, ItemStats>;
  tenants: TenantInstance[];
  companies: CompanyInstance[];
  countries: CountryInstance[];
  creatures: CreatureInstance[];
  gmoItems: GMODef[];
}

export const RecordTab: React.FC<RecordTabProps> = ({
  facilities,
  inventory,
  itemStats,
  tenants,
  companies,
  countries,
  creatures,
  gmoItems
}) => {

  // 1. Facilities count by type
  const facilityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    FACILITIES.forEach(def => {
        counts[def.name] = facilities.filter(f => f.type === def.type).length;
    });
    return counts;
  }, [facilities]);

  // 2. Warehouse Stats
  const warehouseStats = useMemo(() => {
    let foodCount = 0; // Veg, Fruit, Fish, Meat
    let specialtyCount = 0;
    let productCount = 0;
    
    // Map for quick category lookup
    const catMap = new Map<string, ItemCategory>();
    ITEMS.forEach(i => catMap.set(i.id, i.category));
    gmoItems.forEach(i => catMap.set(i.id, i.category));
    SPECIALTIES.forEach(i => catMap.set(i.id, i.category));
    PRODUCTS.forEach(i => catMap.set(i.id, ItemCategory.PRODUCT));

    (Object.entries(inventory) as [string, number][]).forEach(([key, count]) => {
        if (count <= 0) return;
        
        // Handle Citizen separately
        if (key === CITIZEN_ITEM_ID) return;

        // Strip suffix for harvested items
        const baseId = key.replace('_harvested', '');
        
        // Check Products list directly first
        if (PRODUCTS.some(p => p.id === key)) {
            productCount += count;
            return;
        }

        const cat = catMap.get(baseId);
        if (cat === ItemCategory.CROP || cat === ItemCategory.FISH || cat === ItemCategory.LIVESTOCK || cat === ItemCategory.GMO) {
            foodCount += count;
        } else if (cat === ItemCategory.SPECIALTY) {
            specialtyCount += count;
        }
    });

    return { foodCount, specialtyCount, productCount };
  }, [inventory, gmoItems]);

  const citizenCount = inventory[CITIZEN_ITEM_ID] || 0;

  // 3. Research Complete
  const completedResearchCount = useMemo(() => {
    return (Object.values(itemStats) as ItemStats[]).filter(s => s.taste === 5 && s.longevity === 5 && s.looks === 5).length;
  }, [itemStats]);

  // 4. Ruins
  const unlockedRuinsCount = useMemo(() => {
      return RUINS.filter(r => (inventory[r.id] || 0) > 0).length;
  }, [inventory]);

  // 5. Treasures (Types owned)
  const ownedTreasuresCount = useMemo(() => {
      return TREASURES.filter(t => (inventory[t.id] || 0) > 0).length;
  }, [inventory]);

  // 6. Maxed Creatures
  const maxedCreaturesCount = useMemo(() => {
      return creatures.filter(c => c.isUnlocked).length;
  }, [creatures]);

  return (
    <div className="space-y-6">
       <PixelCard title="プレイ記録" color="bg-gray-100">
          <div className="flex items-center gap-2 mb-4 p-2 bg-white border-2 border-gray-300">
             <ClipboardList className="w-6 h-6 text-gray-700" />
             <span className="font-bold text-lg">現在の達成状況</span>
          </div>

          <div className="space-y-6">
             {/* Facilities */}
             <div className="bg-white border-4 border-black p-4">
                 <h4 className="font-bold border-b-2 border-gray-200 mb-2">解放した施設数</h4>
                 <div className="grid grid-cols-2 gap-2 text-sm">
                     {Object.entries(facilityCounts).map(([name, count]) => (
                         <div key={name} className="flex justify-between border-b border-gray-100 py-1">
                             <span>{name}</span>
                             <span className="font-bold">{count} 棟</span>
                         </div>
                     ))}
                     <div className="flex justify-between border-t-2 border-gray-300 pt-1 font-bold">
                         <span>合計</span>
                         <span>{facilities.length} 棟</span>
                     </div>
                 </div>
             </div>

             {/* Items & Warehouse */}
             <div className="bg-white border-4 border-black p-4">
                 <h4 className="font-bold border-b-2 border-gray-200 mb-2">倉庫・所持アイテム数</h4>
                 <div className="space-y-2 text-sm">
                     <div className="flex justify-between items-center bg-green-50 p-2">
                         <span>野菜・果物・魚介・肉 (合計)</span>
                         <span className="font-bold text-lg">{warehouseStats.foodCount.toLocaleString()} 個</span>
                     </div>
                     <div className="flex justify-between items-center bg-yellow-50 p-2">
                         <span>特産品</span>
                         <span className="font-bold text-lg">{warehouseStats.specialtyCount.toLocaleString()} 個</span>
                     </div>
                     <div className="flex justify-between items-center bg-orange-50 p-2">
                         <span>加工商品</span>
                         <span className="font-bold text-lg">{warehouseStats.productCount.toLocaleString()} 個</span>
                     </div>
                     <div className="flex justify-between items-center bg-blue-50 p-2">
                         <span>国民</span>
                         <span className="font-bold text-lg">{citizenCount.toLocaleString()} 人</span>
                     </div>
                 </div>
             </div>

             {/* Research & Exploration */}
             <div className="bg-white border-4 border-black p-4">
                 <h4 className="font-bold border-b-2 border-gray-200 mb-2">研究・探索・開発</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="bg-purple-50 p-2 border border-purple-100">
                         <div className="text-xs text-gray-500">研究完了作物 (★MAX)</div>
                         <div className="text-xl font-bold text-purple-700">{completedResearchCount} 種類</div>
                     </div>
                     <div className="bg-amber-50 p-2 border border-amber-100">
                         <div className="text-xs text-gray-500">解放した遺跡</div>
                         <div className="text-xl font-bold text-amber-700">{unlockedRuinsCount} ヶ所</div>
                     </div>
                     <div className="bg-indigo-50 p-2 border border-indigo-100">
                         <div className="text-xs text-gray-500">解放した国</div>
                         <div className="text-xl font-bold text-indigo-700">{countries.length} ヶ国</div>
                     </div>
                     <div className="bg-gray-50 p-2 border border-gray-200">
                         <div className="text-xs text-gray-500">所持お宝</div>
                         <div className="text-xl font-bold text-gray-700">{ownedTreasuresCount} 個</div>
                     </div>
                 </div>
             </div>

             {/* Business */}
             <div className="bg-white border-4 border-black p-4">
                 <h4 className="font-bold border-b-2 border-gray-200 mb-2">経営状況</h4>
                 <div className="grid grid-cols-2 gap-4 text-center">
                     <div className="p-2 border border-gray-200">
                         <div className="text-xs text-gray-500">所持テナント</div>
                         <div className="text-xl font-bold">{tenants.length} 棟</div>
                     </div>
                     <div className="p-2 border border-gray-200">
                         <div className="text-xs text-gray-500">傘下企業合計</div>
                         <div className="text-xl font-bold">{companies.length} 社</div>
                     </div>
                 </div>
             </div>

             {/* Creatures */}
             <div className="bg-white border-4 border-black p-4">
                 <h4 className="font-bold border-b-2 border-gray-200 mb-2">生物育成</h4>
                 <div className="flex justify-around items-center">
                     <div className="text-center">
                         <div className="text-xs text-gray-500">所持数</div>
                         <div className="text-xl font-bold text-emerald-600">{creatures.length} 匹</div>
                     </div>
                     <div className="text-2xl text-gray-300">/</div>
                     <div className="text-center">
                         <div className="text-xs text-gray-500">育成完了</div>
                         <div className="text-xl font-bold text-yellow-600 flex items-center gap-1 justify-center">
                             <Trophy className="w-4 h-4" /> {maxedCreaturesCount} 匹
                         </div>
                     </div>
                 </div>
             </div>

          </div>
       </PixelCard>
    </div>
  );
};