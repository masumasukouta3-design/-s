
import React from 'react';
import { PixelButton, PixelCard, PixelBadge, PixelAccordion } from './PixelComponents';
import { NationInstance, TraitCategory, NationBonusType } from '../types';
import { 
  TRAIT_OPTIONS, 
  NATION_BUY_PRICE, 
  TRAIT_REROLL_PRICE, 
  getTraitBonusType, 
  getBonusDescription 
} from '../nationalismData';
import { Flag, Lock, Unlock, Shuffle, CheckCircle, Power, User, Crown, Factory, Wheat, MountainSnow, Trophy } from 'lucide-react';

interface NationalismTabProps {
  nations: NationInstance[];
  activeNationId: string | null;
  onBuyNation: () => void;
  onRerollTrait: (nationId: string, category: TraitCategory) => void;
  onConfirmNation: (nationId: string) => void;
  onActivateNation: (nationId: string) => void;
}

export const NationalismTab: React.FC<NationalismTabProps> = ({
  nations,
  activeNationId,
  onBuyNation,
  onRerollTrait,
  onConfirmNation,
  onActivateNation
}) => {
  
  const getCategoryIcon = (cat: TraitCategory) => {
    switch(cat) {
      case TraitCategory.IDEOLOGY: return <Flag className="w-4 h-4" />;
      case TraitCategory.LEADER: return <User className="w-4 h-4" />;
      case TraitCategory.HERO: return <Crown className="w-4 h-4" />;
      case TraitCategory.AGRICULTURE: return <Wheat className="w-4 h-4" />;
      case TraitCategory.INDUSTRY: return <Factory className="w-4 h-4" />;
      case TraitCategory.TERRAIN: return <MountainSnow className="w-4 h-4" />;
      case TraitCategory.ENTERTAINMENT: return <Trophy className="w-4 h-4" />;
    }
  };

  const getBonusColor = (type: NationBonusType | undefined) => {
    switch (type) {
      case NationBonusType.REDUCE_COUNTRY_TIME: return 'text-red-600';
      case NationBonusType.REDUCE_CROP_TIME: return 'text-green-600';
      case NationBonusType.INCREASE_SELL_PRICE: return 'text-yellow-600';
      case NationBonusType.REDUCE_MINE_TIME: return 'text-gray-600';
      case NationBonusType.INCREASE_FRAGMENT_RATE: return 'text-purple-600';
      case NationBonusType.REDUCE_RUIN_TIME: return 'text-amber-600';
      default: return 'text-black';
    }
  };

  return (
    <div className="space-y-6">
      <PixelCard title="国家創設と管理" color="bg-rose-100">
        <div className="bg-white border-4 border-black p-4 mb-4 flex justify-between items-center">
           <div>
              <h3 className="font-bold text-lg">新規国家創設</h3>
              <p className="text-xs text-gray-500">お金を支払い新たな国家を作成します。</p>
           </div>
           <div>
              <div className="text-rose-600 font-bold mb-1">{NATION_BUY_PRICE.toLocaleString()} NAM</div>
              <PixelButton onClick={onBuyNation}>国家を買う</PixelButton>
           </div>
        </div>

        <div className="space-y-6">
          {nations.map((nation) => {
            const isActive = activeNationId === nation.id;
            
            // Calculate current bonuses for display
            const bonusCounts: Record<string, number> = {};
            Object.values(nation.traits).forEach((t: string) => {
                const type = getTraitBonusType(t);
                if (type) bonusCounts[type] = (bonusCounts[type] || 0) + 1;
            });

            return (
              <div key={nation.id} className={`border-4 ${isActive ? 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'border-black'} bg-white p-4 relative`}>
                {isActive && (
                    <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs px-2 py-1 font-bold z-10">
                        発効中
                    </div>
                )}
                
                <div className="flex justify-between items-center border-b-2 border-gray-200 pb-2 mb-4">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Flag className={isActive ? 'text-blue-500' : 'text-black'} /> 
                    {nation.name}
                  </h3>
                  <div className="flex items-center gap-2">
                     {nation.isLocked ? (
                        <div className="flex gap-2">
                           <div className="bg-gray-200 px-2 py-1 text-xs border border-gray-400 flex items-center gap-1 font-bold">
                              <Lock className="w-3 h-3" /> 確定済み
                           </div>
                           <PixelButton 
                              variant={isActive ? 'secondary' : 'primary'} 
                              disabled={isActive}
                              onClick={() => onActivateNation(nation.id)}
                              className="text-xs"
                           >
                              <Power className="w-3 h-3 mr-1" /> {isActive ? '発効中' : '効力を発揮する'}
                           </PixelButton>
                        </div>
                     ) : (
                        <div className="flex gap-2">
                            <div className="bg-yellow-100 px-2 py-1 text-xs border border-yellow-400 flex items-center gap-1 text-yellow-800 font-bold">
                               <Unlock className="w-3 h-3" /> 編集中
                            </div>
                            <PixelButton variant="success" className="text-xs" onClick={() => onConfirmNation(nation.id)}>
                               <CheckCircle className="w-3 h-3 mr-1" /> 国家を確定
                            </PixelButton>
                        </div>
                     )}
                  </div>
                </div>

                {/* Traits Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                   {Object.values(TraitCategory).map(cat => {
                      const traitName = nation.traits[cat];
                      const bonusType = getTraitBonusType(traitName);
                      
                      return (
                         <div key={cat} className="bg-gray-50 border border-gray-300 p-2 flex justify-between items-center">
                            <div className="flex-1">
                               <div className="text-[10px] text-gray-500 font-bold flex items-center gap-1">
                                  {getCategoryIcon(cat)} {cat}
                               </div>
                               <div className={`font-bold text-sm ${getBonusColor(bonusType)}`}>
                                  {traitName}
                               </div>
                               <div className="text-[10px] text-gray-400">
                                  {bonusType ? getBonusDescription(bonusType) : '-'}
                               </div>
                            </div>
                            {!nation.isLocked && (
                               <div className="ml-2">
                                  <button 
                                     onClick={() => onRerollTrait(nation.id, cat)}
                                     className="bg-yellow-300 hover:bg-yellow-400 border border-black p-1 rounded text-xs"
                                     title={`厳選する (${TRAIT_REROLL_PRICE.toLocaleString()} NAM)`}
                                  >
                                     <Shuffle className="w-4 h-4" />
                                  </button>
                               </div>
                            )}
                         </div>
                      );
                   })}
                </div>
                
                {/* Summary */}
                <div className="bg-gray-800 text-white p-2 text-xs">
                   <span className="font-bold text-gray-400 block mb-1">発動ボーナス一覧:</span>
                   <div className="grid grid-cols-2 gap-x-4">
                       {Object.entries(bonusCounts).map(([type, count]) => (
                           <div key={type} className="flex justify-between">
                              <span>{getBonusDescription(type as NationBonusType)}</span>
                              <span className="text-yellow-400 font-bold">Lv.{count}</span>
                           </div>
                       ))}
                       {Object.keys(bonusCounts).length === 0 && <span className="text-gray-500">特になし</span>}
                   </div>
                </div>
              </div>
            );
          })}
          {nations.length === 0 && (
             <div className="text-center py-10 text-gray-500">まだ国家を所有していません。</div>
          )}
        </div>
      </PixelCard>
    </div>
  );
};
