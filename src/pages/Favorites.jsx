import React from 'react';
import { LocationGrid } from '../components/LocationGrid';
import { Star } from 'lucide-react';

export const Favorites = ({ 
  locations = [],
  onCardClick,
  onEditClick,
  onDeleteClick,
  onFavoriteToggle,
  onMarkAsUsed
}) => {
  const favoriteLocations = locations.filter(loc => loc.isFavorite);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Title */}
      <div className="mb-6 select-none">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
          <span>⭐ Saved Favorites</span>
          <span className="text-sm px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
            {favoriteLocations.length} locations
          </span>
        </h2>
        <p className="text-xs text-slate-400 font-medium">Quick access list of your favorite and highest-performing Germany scenery</p>
      </div>

      {favoriteLocations.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-full text-slate-400 mb-4 animate-pulse-subtle">
            <Star size={32} />
          </div>
          <h3 className="font-bold text-slate-700 text-lg">No Favorites Yet</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-sm leading-normal">
            Click the star icon (⭐) on any landscape card to bookmark it and view it here for rapid access.
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <LocationGrid 
            locations={favoriteLocations}
            onCardClick={onCardClick}
            onEditClick={onEditClick}
            onDeleteClick={onDeleteClick}
            onFavoriteToggle={onFavoriteToggle}
            onMarkAsUsed={onMarkAsUsed}
          />
        </div>
      )}
    </div>
  );
};
