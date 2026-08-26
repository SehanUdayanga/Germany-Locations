import React from 'react';
import { LocationCard } from './LocationCard';
import { HelpCircle } from 'lucide-react';

export const LocationGrid = ({ 
  locations = [], 
  onCardClick, 
  onEditClick, 
  onDeleteClick, 
  onFavoriteToggle, 
  onMarkAsUsed,
  activeTab = ''
}) => {
  if (locations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-slate-100 shadow-sm mt-4">
        <div className="p-4 bg-slate-50 border border-slate-100 rounded-full text-slate-400 mb-4 animate-pulse-subtle">
          <HelpCircle size={32} />
        </div>
        <h3 className="font-bold text-slate-700 text-lg">No Locations Found</h3>
        <p className="text-sm text-slate-400 mt-1 max-w-sm leading-normal">
          We couldn't find any locations matching your search filters. Try typing a different keyword or adding a new image URL.
        </p>
      </div>
    );
  }

  // Determine if we should display ranking index (only if in most used tab)
  const isMostUsedTab = activeTab === 'most_used';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 3xl:grid-cols-8 gap-4">
      {locations.map((loc, index) => (
        <LocationCard
          key={loc.id}
          location={loc}
          onCardClick={onCardClick}
          onEditClick={onEditClick}
          onDeleteClick={onDeleteClick}
          onFavoriteToggle={onFavoriteToggle}
          onMarkAsUsed={onMarkAsUsed}
          rank={index + 1}
          showRank={isMostUsedTab}
        />
      ))}
    </div>
  );
};
