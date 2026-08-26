import React from 'react';
import { LocationGrid } from '../components/LocationGrid';

export const CategoryPage = ({ 
  locations = [],
  categoryKey,
  categoryLabel,
  categoryEmoji,
  onCardClick,
  onEditClick,
  onDeleteClick,
  onFavoriteToggle,
  onMarkAsUsed
}) => {
  // Filter by matching category
  const filtered = locations.filter(loc => {
    const itemCat = (loc.category || '').toLowerCase();
    
    // Normalize matching keys (e.g. 'castle' matches 'castle', 'nature' matches 'nature' and 'mountain')
    if (categoryKey === 'nature') {
      return itemCat === 'nature' || itemCat === 'mountain';
    }
    if (categoryKey === 'landmark') {
      return itemCat === 'landmark' || itemCat === 'architecture';
    }
    
    // Replace underscores to match categories like 'Historic Town' -> 'historic_town'
    const keyWithSpace = categoryKey.replace('_', ' ');
    return itemCat === categoryKey || itemCat === keyWithSpace;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Title */}
      <div className="mb-6 select-none">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
          <span>{categoryEmoji} {categoryLabel}</span>
          <span className="text-sm px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
            {filtered.length} locations
          </span>
        </h2>
        <p className="text-xs text-slate-400 font-medium">Browse landscapes categorized under {categoryLabel}</p>
      </div>

      <div className="mt-4">
        <LocationGrid 
          locations={filtered}
          onCardClick={onCardClick}
          onEditClick={onEditClick}
          onDeleteClick={onDeleteClick}
          onFavoriteToggle={onFavoriteToggle}
          onMarkAsUsed={onMarkAsUsed}
        />
      </div>
    </div>
  );
};
