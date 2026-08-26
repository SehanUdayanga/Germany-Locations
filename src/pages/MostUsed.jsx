import React from 'react';
import { LocationGrid } from '../components/LocationGrid';
import { BarChart3, HelpCircle } from 'lucide-react';

export const MostUsed = ({ 
  locations = [],
  onCardClick,
  onEditClick,
  onDeleteClick,
  onFavoriteToggle,
  onMarkAsUsed
}) => {
  // Filter for items that have been used at least once, then sort by usageCount desc
  const sortedUsedLocations = [...locations]
    .filter(loc => (loc.usageCount || 0) > 0)
    .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Title */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-2 select-none">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <span>🔥 Most Used Images</span>
            <span className="text-sm px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
              {sortedUsedLocations.length} locations
            </span>
          </h2>
          <p className="text-xs text-slate-400 font-medium">Ranked by post frequency to identify high-performing assets</p>
        </div>
      </div>

      {sortedUsedLocations.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-full text-slate-400 mb-4 animate-pulse-subtle">
            <BarChart3 size={32} />
          </div>
          <h3 className="font-bold text-slate-700 text-lg">No Usage Logged Yet</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-sm leading-normal">
            You haven't marked any locations as used. Choose a card on the <strong>All Places</strong> tab and select <strong>Mark as Used</strong> to start tracking usage.
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <LocationGrid 
            locations={sortedUsedLocations}
            onCardClick={onCardClick}
            onEditClick={onEditClick}
            onDeleteClick={onDeleteClick}
            onFavoriteToggle={onFavoriteToggle}
            onMarkAsUsed={onMarkAsUsed}
            activeTab="most_used"
          />
        </div>
      )}
    </div>
  );
};
