
import React from 'react';
import { PixelButton, PixelCard, PixelBadge } from './PixelComponents';
import { CountryInstance, Inventory, CountryDef } from '../types';
import { COUNTRIES, BONDS, SPECIALTIES, getUpgradeCost, calculateYield, COUNTRY_PRODUCTION_TIME_SEC, canConquer } from '../countryData';
import { WEAPONS } from '../miningData';
import { Sword, TrendingUp, Shield, Vote, Lock, CheckCircle2, Factory, Clock } from 'lucide-react';

interface CountryTabProps {
  countries: CountryInstance[];
  inventory: Inventory;
  onConquer: (def: CountryDef) => void;
  onStartProduction: (defId: string) => void;
  onCollect: (defId: string) => void;
  onUpgrade: (defId: string, type: 'military' | 'economic' | 'political') => void;
}

export const CountryTab: React.FC<CountryTabProps> = ({
  countries,
  inventory,
  onConquer,
  onStartProduction,
  onCollect,
  onUpgrade
}) => {
  
  const renderCountryCard = (def: CountryDef) => {
    const instance = countries.find(c => c.defId === def.id);
    const isConquered = !!instance;
    const conqueredIds = countries.map(c => c.defId);
    const isUnlocked = canConquer(def.id, conqueredIds);

    const weapon = WEAPONS.find(w => w.id === def.requiredWeaponId);
    const weaponCount = inventory[def.requiredWeaponId] || 0;
    const canAffordConquest = weaponCount >= def.requiredWeaponCount;

    if (!isConquered) {
      return (
        <div key={def.id} className={`border-4 border-black p-4 relative ${isUnlocked ? 'bg-white' : 'bg-gray-300 opacity-75'}`}>
           {!isUnlocked && (
             <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/10">
               <Lock className="w-12 h-12 text-gray-600" />
             </div>
           )}
           <h3 className="text-xl font-bold flex items-center gap-2 mb-2">
             {def.emoji} {def.name}
           </h3>
           <div className="bg-red-50 p-3 border border-red-200 mb-4">
             <div className="text-xs font-bold text-red-800 mb-1">征服条件:</div>
             <div className={`flex items-center gap-2 ${canAffordConquest ? 'text-green-600' : 'text-red-600'}`}>
                <span>{weapon?.emoji} {weapon?.name}</span>
                <span className="font-bold">x {def.requiredWeaponCount}</span>
                <span className="text-xs text-black">(所持: {weaponCount})</span>
             </div>
             <div className="mt-2 text-xs font-bold text-blue-800">
                報酬: 国民 +{def.rewardCitizens}人
             </div>
           </div>
           <PixelButton 
              fullWidth 
              variant="danger" 
              disabled={!isUnlocked || !canAffordConquest}
              onClick={() => onConquer(def)}
           >
              <Sword className="w-4 h-4 mr-2" /> 征服する
           </PixelButton>
        </div>
      );
    }

    // Conquered View
    const { specialtyCount, bondCount } = calculateYield(instance.ranks);
    const bondItem = BONDS.find(b => b.id === def.bondId);
    const specialtyItem = SPECIALTIES.find(s => s.id === def.specialtyId);
    
    const isProducing = instance.status === 'PRODUCING';
    const isReady = instance.status === 'READY';
    const progressPercent = (instance.productionProgress / COUNTRY_PRODUCTION_TIME_SEC) * 100;

    const renderUpgradeBtn = (type: 'military' | 'economic' | 'political', label: string, icon: React.ReactNode) => {
        const level = instance.ranks[type];
        const cost = getUpgradeCost(level);
        const ownedBonds = inventory[def.bondId] || 0;
        const canUpgrade = ownedBonds >= cost && level < 10;

        return (
           <div className="flex items-center justify-between text-xs mb-1">
              <div className="flex items-center gap-1">
                 {icon} {label} <span className="font-bold">Lv.{level}</span>
              </div>
              {level < 10 ? (
                 <button 
                   onClick={() => onUpgrade(def.id, type)}
                   disabled={!canUpgrade}
                   className={`px-2 py-0.5 border border-black ${canUpgrade ? 'bg-yellow-300 hover:bg-yellow-400' : 'bg-gray-200 text-gray-400'}`}
                 >
                    UP ({cost})
                 </button>
              ) : <span className="text-orange-500 font-bold">MAX</span>}
           </div>
        );
    };

    return (
        <div key={def.id} className="border-4 border-black p-4 bg-white shadow-[4px_4px_0_0_rgba(0,0,0,0.1)]">
            <div className="flex justify-between items-start mb-4 border-b-2 border-gray-200 pb-2">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    {def.emoji} {def.name}
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded border border-green-300">征服済</span>
                </h3>
                <div className="text-right text-xs">
                    <div>所持国債:</div>
                    <div className="font-bold text-lg">{inventory[def.bondId] || 0}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {/* Stats & Upgrade */}
               <div className="bg-gray-50 p-2 border border-gray-200">
                  <h4 className="font-bold text-sm mb-2 text-center bg-gray-200 py-1">国力ランク</h4>
                  {renderUpgradeBtn('military', '軍事力', <Sword className="w-3 h-3"/>)}
                  {renderUpgradeBtn('economic', '経済力', <TrendingUp className="w-3 h-3"/>)}
                  {renderUpgradeBtn('political', '政治力', <Vote className="w-3 h-3"/>)}
               </div>

               {/* Production */}
               <div className="bg-blue-50 p-2 border border-blue-200 flex flex-col justify-between">
                  <div className="text-xs space-y-1 mb-2">
                     <div className="font-bold border-b border-blue-200">生産能力 (1回あたり)</div>
                     <div>{specialtyItem?.emoji} {specialtyItem?.name}: <span className="font-bold">x{specialtyCount}</span></div>
                     <div>{bondItem?.emoji} {bondItem?.name}: <span className="font-bold">x{bondCount}</span></div>
                  </div>
                  
                  {isProducing && !isReady && (
                      <div className="w-full bg-gray-200 h-4 rounded overflow-hidden relative border border-gray-400 mb-1">
                          <div className="h-full bg-blue-500 transition-all duration-1000" style={{width: `${progressPercent}%`}}></div>
                      </div>
                  )}

                  {!isProducing && !isReady && (
                      <PixelButton fullWidth onClick={() => onStartProduction(def.id)} className="text-xs">
                          <Factory className="w-3 h-3 mr-1" /> 生産開始
                      </PixelButton>
                  )}
                  {isProducing && !isReady && (
                      <PixelButton fullWidth disabled variant="secondary" className="text-xs">
                          <Clock className="w-3 h-3 mr-1 animate-spin" /> 生産中
                      </PixelButton>
                  )}
                  {isReady && (
                      <PixelButton fullWidth variant="warning" onClick={() => onCollect(def.id)} className="animate-pulse text-xs">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> 回収する
                      </PixelButton>
                  )}
               </div>
            </div>
        </div>
    );
  };

  return (
    <div className="space-y-6">
       <PixelCard title="世界征服" color="bg-indigo-900">
           <div className="bg-indigo-800 p-4 text-white text-center mb-4 border-2 border-indigo-600">
               <h2 className="text-lg font-bold mb-2">征服マップ</h2>
               <p className="text-xs text-indigo-200">
                  武器を使用して国を征服し、国民と特産品を手に入れましょう。<br/>
                  国債を使って国のランクを上げると、生産量が増加します。
               </p>
           </div>
           
           <div className="grid grid-cols-1 gap-6 relative">
              {/* Simple Visualization of Tree Flow could go here, but list is fine for now */}
              {COUNTRIES.map(renderCountryCard)}
           </div>
       </PixelCard>
    </div>
  );
};
