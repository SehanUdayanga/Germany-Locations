import React from 'react';
import { ArrowUpDown } from 'lucide-react';

export const FilterBar = ({ 
  selectedFilter, 
  setSelectedFilter,
  selectedSort,
  setSelectedSort 
}) => {
  const chips = [
    { id: 'all', label: 'All Places', emoji: '🏠' },
    { id: 'proven', label: 'Proven', emoji: '🔥' },
    { id: 'favorites', label: 'Favorites', emoji: '⭐' },
    { id: 'castle', label: 'Castles', emoji: '🏰' },
    { id: 'city', label: 'Cities', emoji: '🏙️' },
    { id: 'historic_town', label: 'Historic Towns', emoji: '🏘️' },
    { id: 'bridge', label: 'Bridges', emoji: '🌉' },
    { id: 'nature', label: 'Nature', emoji: '🌄' },
    { id: 'landmark', label: 'Landmarks', emoji: '🏛️' },
    { id: 'automotive', label: 'Automotive', emoji: '🚗' },
  ];

  const sortOptions = [
    { id: 'most_used', label: 'Most Used' },
    { id: 'highest_likes', label: 'Highest Likes' },
    { id: 'highest_engagement', label: 'Highest Engagement' },
    { id: 'recently_used', label: 'Recently Used' },
    { id: 'recently_added', label: 'Recently Added' },
    { id: 'alpha_asc', label: 'Alphabetical A–Z' },
    { id: 'alpha_desc', label: 'Alphabetical Z–A' },
  ];

  return (
    <div className="flex flex-col gap-4 mb-6">
      {/* Scrollable Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none select-none -mx-4 px-4 md:mx-0 md:px-0">
        {chips.map((chip) => {
          const isActive = selectedFilter === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => setSelectedFilter(chip.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 border cursor-pointer
                ${isActive 
                  ? 'bg-navy-900 border-navy-900 text-white shadow-sm scale-[1.02]' 
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }
              `}
            >
              <span>{chip.emoji}</span>
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sorting Controls */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-500 font-medium">
          Filter and sort results
        </span>
        <div className="flex items-center gap-2">
          <ArrowUpDown size={14} className="text-slate-400" />
          <select
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-navy-400 shadow-sm cursor-pointer"
          >
            {sortOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
