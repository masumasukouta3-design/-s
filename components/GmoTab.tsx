
import React, { useState } from 'react';
import { PixelButton, PixelCard, PixelBadge } from './PixelComponents';
import { ItemDef, GMODef, Inventory, ItemCategory } from '../types';
import { ITEMS } from '../constants';
import { createGMO, getRequiredIngredientsCount, GMO_MAX_GENERATION, GMO_MAX_SLOTS } from '../gmoData';
import { Dna, Trash2, FlaskConical, ShoppingCart } from 'lucide-react';

interface GmoTabProps {
  inventory: Inventory;
  gmoItems: GMODef[];
  onSynthesize: (newItem: GMODef, costAmount: number, parentAId: string, parentBId: string) => void;
  onDelete: (id: string) => void;
  onBuy: (item: GMODef, amount: number) => void;
}

export const GmoTab: React.FC<GmoTabProps> = ({
  inventory,
  gmoItems,
  onSynthesize,
  onDelete,
  onBuy
}) => {
  const [selectedA, setSelectedA] = useState<string>('');
  const [selectedB, setSelectedB] = useState<string>('');

  // Combine standard items and GMO items for selection
  const allItems: (ItemDef | GMODef)[] = [...ITEMS, ...gmoItems];

  const getItem = (id: string) => allItems.find(i => i.id === id);

  const itemA = getItem(selectedA);
  const itemB = getItem(selectedB);

  const getGen = (item: ItemDef | GMODef | undefined) => 
    item && 'generation' in item ? (item as GMODef).generation : 0;

  const targetGeneration = (itemA && itemB) 
    ? Math.max(getGen(itemA), getGen(itemB)) + 1 
    : 1;

  const requiredCount = getRequiredIngredientsCount(targetGeneration);

  const canSynthesize = () => {
    if (!itemA || !itemB) return false;
    if (gmoItems.length >= GMO_MAX_SLOTS) return false;
    if (targetGeneration > GMO_MAX_GENERATION) return false;
    
    // Check Inventory (Needs harvested version)
    const invIdA = selectedA.startsWith('gmo_') ? `${selectedA}_harvested` : `${selectedA}_harvested`;
    const invIdB = selectedB.startsWith('gmo_') ? `${selectedB}_harvested` : `${selectedB}_harvested`;

    const countA = inventory[invIdA] || 0;
    const countB = inventory[invIdB] || 0;

    if (selectedA === selectedB) {
        return countA >= requiredCount * 2;
    }
    return countA >= requiredCount && countB >= requiredCount;
  };

  const handleSynthesize = () => {
    if (!canSynthesize() || !itemA || !itemB) return;
    
    const newId = `gmo_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const newItem = createGMO(newId, itemA, itemB);

    onSynthesize(newItem, requiredCount, itemA.id, itemB.id);
    setSelectedA('');
    setSelectedB('');
  };

  return (
    <div className="space-y-6">
      {/* Factory */}
      <PixelCard title="遺伝子組み換え工場" color="bg-pink-100">
         <div className="bg-white border-4 border-black p-4 mb-4">
             <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
                <FlaskConical className="w-5 h-5" />
                <span>異なる作物を掛け合わせて新種を作成します。 (最大100種)</span>
             </div>

             <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
                 {/* Input A */}
                 <div className="flex-1 w-full">
                     <label className="text-xs font-bold block mb-1">素材 A</label>
                     <select 
                        className="w-full border-2 border-black p-2 bg-gray-50"
                        value={selectedA}
                        onChange={(e) => setSelectedA(e.target.value)}
                     >
                        <option value="">選択してください</option>
                        {allItems
                            .filter(i => i.category === ItemCategory.CROP || i.category === ItemCategory.FISH || i.category === ItemCategory.LIVESTOCK || i.category === ItemCategory.GMO)
                            .map(i => {
                                const invId = i.category === ItemCategory.GMO ? `${i.id}_harvested` : `${i.id}_harvested`;
                                const count = inventory[invId] || 0;
                                const gen = 'generation' in i ? (i as GMODef).generation : 0;
                                return (
                                    <option key={i.id} value={i.id}>
                                        {i.emoji} {i.name} (所持: {count}) [Gen{gen}]
                                    </option>
                                );
                            })
                        }
                     </select>
                 </div>

                 <div className="text-2xl font-black text-pink-500">+</div>

                 {/* Input B */}
                 <div className="flex-1 w-full">
                     <label className="text-xs font-bold block mb-1">素材 B</label>
                     <select 
                        className="w-full border-2 border-black p-2 bg-gray-50"
                        value={selectedB}
                        onChange={(e) => setSelectedB(e.target.value)}
                     >
                         <option value="">選択してください</option>
                         {allItems
                             .filter(i => i.category === ItemCategory.CROP || i.category === ItemCategory.FISH || i.category === ItemCategory.LIVESTOCK || i.category === ItemCategory.GMO)
                             .map(i => {
                                 const invId = i.category === ItemCategory.GMO ? `${i.id}_harvested` : `${i.id}_harvested`;
                                 const count = inventory[invId] || 0;
                                 const gen = 'generation' in i ? (i as GMODef).generation : 0;
                                 return (
                                     <option key={i.id} value={i.id}>
                                         {i.emoji} {i.name} (所持: {count}) [Gen{gen}]
                                     </option>
                                 );
                             })
                         }
                     </select>
                 </div>
             </div>

             {/* Preview & Action */}
             {itemA && itemB && (
                 <div className="bg-pink-50 border-2 border-pink-300 p-4 text-center">
                     <div className="text-xs font-bold text-gray-500 mb-2">生成プレビュー</div>
                     <div className="flex items-center justify-center gap-4 mb-2">
                         <div className="text-2xl">🧬</div>
                         <div className="text-xl font-bold">
                             {createGMO('preview', itemA, itemB).name}
                         </div>
                         <PixelBadge color="bg-purple-200">Gen {targetGeneration}</PixelBadge>
                     </div>
                     <div className="text-xs mb-4">
                         必要素材数: <span className="font-bold text-red-600">{requiredCount.toLocaleString()} 個ずつ</span>
                     </div>
                     
                     <PixelButton 
                        onClick={handleSynthesize} 
                        disabled={!canSynthesize()}
                        className="w-full md:w-1/2"
                     >
                        <Dna className="w-4 h-4 mr-2 inline" /> 遺伝子組み換え実行
                     </PixelButton>
                     {!canSynthesize() && (
                         <div className="text-red-500 text-xs mt-2 font-bold">
                             {gmoItems.length >= GMO_MAX_SLOTS 
                                ? "これ以上作成できません (上限100種)" 
                                : targetGeneration > GMO_MAX_GENERATION
                                    ? "これ以上世代を進められません"
                                    : "素材が足りません"}
                         </div>
                     )}
                 </div>
             )}
         </div>

         {/* Created GMO List */}
         <div className="space-y-2">
             <h4 className="font-bold text-sm border-b-2 border-pink-200 mb-2">作成済みリスト ({gmoItems.length}/100)</h4>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                 {gmoItems.map(gmo => (
                     <div key={gmo.id} className="bg-white border-2 border-gray-200 p-2 flex justify-between items-center">
                         <div>
                             <div className="font-bold text-sm">{gmo.emoji} {gmo.name}</div>
                             <div className="text-[10px] text-gray-500">
                                 Gen{gmo.generation} | 売値: {gmo.baseSellPrice}
                             </div>
                         </div>
                         <button 
                            onClick={() => onDelete(gmo.id)}
                            className="text-red-500 hover:bg-red-50 p-1 rounded"
                            title="削除"
                         >
                             <Trash2 className="w-4 h-4" />
                         </button>
                     </div>
                 ))}
                 {gmoItems.length === 0 && <div className="text-xs text-gray-400 p-2">まだありません</div>}
             </div>
         </div>
      </PixelCard>

      {/* Shop */}
      <PixelCard title="遺伝子農場 (直売所)" color="bg-green-100">
          <div className="bg-green-50 p-4 border-4 border-black mb-4 flex items-center gap-2">
              <ShoppingCart className="w-6 h-6 text-green-700" />
              <div>
                  <h3 className="font-bold">GMOシードショップ</h3>
                  <p className="text-xs text-gray-600">作成した遺伝子組み換え作物の種や稚魚を購入できます。</p>
              </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {gmoItems.map(item => (
                  <div key={item.id} className="bg-white border-2 border-black p-3 shadow-sm flex flex-col justify-between">
                      <div>
                          <div className="flex justify-between items-start">
                              <span className="font-bold text-lg">{item.seedEmoji} {item.name}</span>
                              <PixelBadge color="bg-yellow-200">{item.buyPrice} NAM</PixelBadge>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                              Gen{item.generation} | 所持: {inventory[item.id] || 0}
                          </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                          <PixelButton className="flex-1 text-xs" onClick={() => onBuy(item, 10)}>10個</PixelButton>
                          <PixelButton className="flex-1 text-xs" variant="secondary" onClick={() => onBuy(item, 1000)}>1000個</PixelButton>
                      </div>
                  </div>
              ))}
              {gmoItems.length === 0 && <div className="col-span-full text-center py-8 text-gray-400">作成された作物がありません。</div>}
          </div>
      </PixelCard>
    </div>
  );
};
