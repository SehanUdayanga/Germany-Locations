import { FilterBar } from '../components/FilterBar';
import { LocationGrid } from '../components/LocationGrid';

export const AllPlaces = ({ 
  locations = [],
  filteredLocations = [],
  selectedFilter,
  setSelectedFilter,
  selectedSort,
  setSelectedSort,
  onCardClick,
  onEditClick,
  onDeleteClick,
  onFavoriteToggle,
  onMarkAsUsed
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Page Title */}
      <div className="mb-6 select-none">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
          <span>Explore Landscapes</span>
          <span className="text-sm px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
            {filteredLocations.length} locations
          </span>
        </h2>
        <p className="text-xs text-slate-400 font-medium">Browse and search your entire photo collection and copy text for social posts</p>
      </div>

      {/* Filter and Sorting Row */}
      <FilterBar 
        selectedFilter={selectedFilter}
        setSelectedFilter={setSelectedFilter}
        selectedSort={selectedSort}
        setSelectedSort={setSelectedSort}
      />

      {/* Grid Display */}
      <div className="mt-4">
        <LocationGrid 
          locations={filteredLocations}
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
