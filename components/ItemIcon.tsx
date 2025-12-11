import React from 'react';
import { ItemDef, GMODef, ItemCategory } from '../types';

interface ItemIconProps {
  item: ItemDef | GMODef | null;
  type: 'seed' | 'crop';
  size?: string;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ item, type, size = "text-xl" }) => {
  if (!item) return <span className={size}>❓</span>;

  // Check if item is CROP or GMO-CROP
  const isCrop = item.category === ItemCategory.CROP || 
                 (item.category === ItemCategory.GMO && (item as GMODef).compatibleCategory === ItemCategory.CROP);

  if (isCrop) {
      // Map tailwind text sizes to pixel dimensions roughly for the image
      let dims = "w-6 h-6";
      if (size.includes("text-xs")) dims = "w-3 h-3";
      if (size.includes("text-sm")) dims = "w-4 h-4";
      if (size.includes("text-lg")) dims = "w-5 h-5";
      if (size.includes("text-xl")) dims = "w-7 h-7";
      if (size.includes("text-2xl")) dims = "w-8 h-8";
      if (size.includes("text-3xl")) dims = "w-10 h-10";
      if (size.includes("text-4xl")) dims = "w-12 h-12";
      if (size.includes("text-6xl")) dims = "w-20 h-20";

      return <img src="/IMAGE_7641.jpeg" alt={item.name} className={`inline-block object-contain ${dims}`} />;
  }

  const emoji = type === 'seed' ? item.seedEmoji : item.emoji;
  return <span className={size}>{emoji}</span>;
};
