import React, { useState, useEffect } from 'react';
import { ToastProvider, useToast } from './components/Toast';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { AllPlaces } from './pages/AllPlaces';
import { MostUsed } from './pages/MostUsed';
import { Favorites } from './pages/Favorites';
import { CategoryPage } from './pages/CategoryPage';
import { LocationModal } from './components/LocationModal';
import { AddLocationModal } from './components/AddLocationModal';
import { EditLocationModal } from './components/EditLocationModal';
import { Auth } from './components/Auth';
import { ConfigNotice } from './components/ConfigNotice';
import { useLocations } from './hooks/useLocations';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { ShieldAlert, Trash2, Loader2, WifiOff } from 'lucide-react';

const AppContent = () => {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Monitor Supabase Auth Session
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const user = session?.user || null;

  const { 
    locations, 
    isLoading,
    isSaving,
    error,
    isOnline,
    addLocation, 
    updateLocation, 
    toggleFavorite, 
    markAsUsed, 
    deleteLocation, 
    resetAllData,
    exportBackup,
    importBackup
  } = useLocations(user);

  const { showToast } = useToast();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState('all');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Filter chips state (only active on 'All Places' page)
  const [selectedFilter, setSelectedFilter] = useState('all');
  
  // Sorting state (only active on 'All Places' page)
  const [selectedSort, setSelectedSort] = useState('most_used');

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [editFocusField, setEditFocusField] = useState(null);

  // Custom Delete Confirmation Modal state
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [locationToDeleteId, setLocationToDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Settings Reset confirmation state
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Show config notice if Supabase environment variables are missing
  if (!isSupabaseConfigured()) {
    return <ConfigNotice />;
  }

  // Auth loading spinner
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-navy-300 font-semibold uppercase tracking-wider">
            Initializing Germany Landscapes...
          </p>
        </div>
      </div>
    );
  }

  // If not logged in, show Auth component
  if (!session) {
    return <Auth onAuthSuccess={(user) => setSession({ user })} />;
  }

  // 1. Search Filter Logic
  const getSearchedLocations = (list) => {
    if (!searchQuery.trim()) return list;
    const query = searchQuery.toLowerCase().trim();
    return list.filter(item => {
      const matchName = item.name ? item.name.toLowerCase().includes(query) : false;
      const matchLoc = item.location ? item.location.toLowerCase().includes(query) : false;
      const matchCat = item.category ? item.category.toLowerCase().includes(query) : false;
      const matchTags = Array.isArray(item.hashtags) 
        ? item.hashtags.some(tag => tag.toLowerCase().includes(query)) 
        : false;
      const matchNotes = item.notes ? item.notes.toLowerCase().includes(query) : false;
      return matchName || matchLoc || matchCat || matchTags || matchNotes;
    });
  };

  // 2. Filter Chips Logic (All Places page category filters)
  const getFilteredLocations = (list) => {
    if (selectedFilter === 'all') return list;
    if (selectedFilter === 'proven') return list.filter(item => item.isProven);
    if (selectedFilter === 'favorites') return list.filter(item => item.isFavorite);
    
    // Normalize matching keys
    return list.filter(item => {
      const cat = (item.category || '').toLowerCase();
      if (selectedFilter === 'nature') return cat === 'nature' || cat === 'mountain';
      if (selectedFilter === 'landmark') return cat === 'landmark' || cat === 'architecture';
      
      const keyWithSpace = selectedFilter.replace('_', ' ');
      return cat === selectedFilter || cat === keyWithSpace;
    });
  };

  // 3. Sorting Dropdown Logic
  const getSortedLocations = (list) => {
    return [...list].sort((a, b) => {
      if (selectedSort === 'most_used') {
        return (b.usageCount || 0) - (a.usageCount || 0);
      }
      if (selectedSort === 'highest_likes') {
        return (b.likes || 0) - (a.likes || 0);
      }
      if (selectedSort === 'highest_engagement') {
        const scoreA = (a.likes || 0) + (a.comments || 0) * 3 + (a.shares || 0) * 5;
        const scoreB = (b.likes || 0) + (b.comments || 0) * 3 + (b.shares || 0) * 5;
        return scoreB - scoreA;
      }
      if (selectedSort === 'recently_used') {
        if (!a.lastUsed) return 1;
        if (!b.lastUsed) return -1;
        return new Date(b.lastUsed) - new Date(a.lastUsed);
      }
      if (selectedSort === 'recently_added') {
        if (!a.createdAt) return 1;
        if (!b.createdAt) return -1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (selectedSort === 'alpha_asc') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (selectedSort === 'alpha_desc') {
        return (b.name || '').localeCompare(a.name || '');
      }
      return 0;
    });
  };

  // Compute final lists
  const searched = getSearchedLocations(locations);
  const filteredAndSorted = getSortedLocations(getFilteredLocations(searched));

  // Modal actions handlers
  const handleCardClick = (location) => {
    setSelectedLocation(location);
    setIsDetailOpen(true);
  };

  const handleEditClick = (id, focusField = null) => {
    const loc = locations.find(item => item.id === id);
    if (loc) {
      setSelectedLocation(loc);
      setEditFocusField(focusField);
      setIsEditOpen(true);
    }
  };

  const handleSaveNewLocation = async (newLoc) => {
    try {
      await addLocation(newLoc);
      showToast('✓ New location saved to cloud!', 'success');
      setIsAddOpen(false);
    } catch (err) {
      showToast('Unable to save this location. Please try again.', 'error');
    }
  };

  const handleSaveEditedLocation = async (id, updatedFields) => {
    try {
      await updateLocation(id, updatedFields);
      showToast('✓ Location updated in cloud!', 'success');
      // If detail modal is open for this item, sync detail modal data
      if (selectedLocation && selectedLocation.id === id) {
        setSelectedLocation(prev => ({ ...prev, ...updatedFields }));
      }
    } catch (err) {
      showToast('Unable to update location. Please try again.', 'error');
    }
  };

  // Deletion triggers
  const handleDeleteTrigger = (id) => {
    setLocationToDeleteId(id);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (locationToDeleteId) {
      setIsDeleting(true);
      try {
        await deleteLocation(locationToDeleteId);
        showToast('✓ Location deleted', 'success');
        setIsDeleteConfirmOpen(false);
        // Close detail modal too if deleted item was being viewed
        if (selectedLocation && selectedLocation.id === locationToDeleteId) {
          setIsDetailOpen(false);
          setSelectedLocation(null);
        }
        setLocationToDeleteId(null);
      } catch (err) {
        showToast('Failed to delete location. Please try again.', 'error');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  // App Reset triggers
  const handleResetTrigger = () => {
    setIsResetConfirmOpen(true);
  };

  const confirmReset = async () => {
    setIsResetting(true);
    try {
      await resetAllData();
      showToast('✓ Cloud data reset to default locations', 'success');
      setIsResetConfirmOpen(false);
      setActiveTab('all');
    } catch (err) {
      showToast('Failed to reset data. Please try again.', 'error');
    } finally {
      setIsResetting(false);
    }
  };

  // Category labels helper mapping
  const categoryMeta = {
    castle: { label: 'Castles', emoji: '🏰' },
    city: { label: 'Cities', emoji: '🏙️' },
    nature: { label: 'Nature', emoji: '🌄' },
    landmark: { label: 'Landmarks', emoji: '🌉' },
    historic_town: { label: 'Historic Towns', emoji: '🏘️' }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Offline Alert Banner */}
      {!isOnline && (
        <div className="bg-amber-600 text-white text-xs font-semibold py-2 px-4 text-center flex items-center justify-center gap-2 shadow-inner">
          <WifiOff size={14} />
          <span>You're offline. Cloud synchronization will resume automatically once connection is restored.</span>
        </div>
      )}

      {/* Header (Title, search bar, sync status, and account settings) */}
      <Header 
        user={user}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onAddClick={() => setIsAddOpen(true)}
        onResetClick={handleResetTrigger}
        onExportClick={exportBackup}
        onImportClick={importBackup}
        isOnline={isOnline}
        isSaving={isSaving}
      />

      {/* Tabs navigation bar */}
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Page Content Renderer */}
      <main className="flex-grow pb-12">
        {isLoading ? (
          <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-amber-600 mb-3" />
            <p className="font-bold text-sm text-slate-700">Loading your Germany locations...</p>
            <p className="text-xs text-slate-400 mt-1">Synchronizing with Supabase cloud</p>
          </div>
        ) : (
          <>
            {activeTab === 'all' && (
              <AllPlaces 
                locations={locations}
                filteredLocations={filteredAndSorted}
                selectedFilter={selectedFilter}
                setSelectedFilter={setSelectedFilter}
                selectedSort={selectedSort}
                setSelectedSort={setSelectedSort}
                onCardClick={handleCardClick}
                onEditClick={handleEditClick}
                onDeleteClick={handleDeleteTrigger}
                onFavoriteToggle={toggleFavorite}
                onMarkAsUsed={markAsUsed}
              />
            )}

            {activeTab === 'most_used' && (
              <MostUsed 
                locations={searched}
                onCardClick={handleCardClick}
                onEditClick={handleEditClick}
                onDeleteClick={handleDeleteTrigger}
                onFavoriteToggle={toggleFavorite}
                onMarkAsUsed={markAsUsed}
              />
            )}

            {activeTab === 'favorites' && (
              <Favorites 
                locations={searched}
                onCardClick={handleCardClick}
                onEditClick={handleEditClick}
                onDeleteClick={handleDeleteTrigger}
                onFavoriteToggle={toggleFavorite}
                onMarkAsUsed={markAsUsed}
              />
            )}

            {categoryMeta[activeTab] && (
              <CategoryPage 
                locations={searched}
                categoryKey={activeTab}
                categoryLabel={categoryMeta[activeTab].label}
                categoryEmoji={categoryMeta[activeTab].emoji}
                onCardClick={handleCardClick}
                onEditClick={handleEditClick}
                onDeleteClick={handleDeleteTrigger}
                onFavoriteToggle={toggleFavorite}
                onMarkAsUsed={markAsUsed}
              />
            )}
          </>
        )}
      </main>

      {/* Footer copyright and note */}
      <footer className="bg-slate-900 border-t border-navy-950 py-6 text-center text-xs text-navy-400 select-none">
        <p className="font-medium">🇩🇪 Germany Landscapes Content Selection Library</p>
        <p className="mt-1 text-[10px] opacity-75">Cloud-synchronized with Supabase • Built with React, Vite & Tailwind CSS</p>
      </footer>

      {/* 1. Detail Modal */}
      {isDetailOpen && selectedLocation && (
        <LocationModal
          location={selectedLocation}
          onClose={() => {
            setIsDetailOpen(false);
            setSelectedLocation(null);
          }}
          onEditClick={handleEditClick}
          onFavoriteToggle={toggleFavorite}
          onMarkAsUsed={markAsUsed}
        />
      )}

      {/* 2. Add New Location Modal */}
      {isAddOpen && (
        <AddLocationModal 
          onClose={() => setIsAddOpen(false)}
          onSave={handleSaveNewLocation}
        />
      )}

      {/* 3. Edit Location Modal */}
      {isEditOpen && selectedLocation && (
        <EditLocationModal 
          location={selectedLocation}
          initialFocusField={editFocusField}
          onClose={() => {
            setIsEditOpen(false);
            setSelectedLocation(null);
            setEditFocusField(null);
          }}
          onSave={handleSaveEditedLocation}
        />
      )}

      {/* 4. Custom Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl animate-slide-in text-slate-800 border border-slate-100">
            <div className="flex flex-col items-center text-center">
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-full mb-4 animate-pulse-subtle">
                <Trash2 size={26} />
              </div>
              <h3 className="font-extrabold text-slate-800 text-lg">Confirm Delete</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed max-w-[280px]">
                Are you sure you want to delete this location? This will remove it from your cloud account across all devices.
              </p>
              
              <div className="flex items-center gap-3 w-full mt-6">
                <button
                  disabled={isDeleting}
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  className="flex-grow py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={isDeleting}
                  onClick={confirmDelete}
                  className="flex-grow py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Confirm Delete</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Custom Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl animate-slide-in text-slate-800 border border-slate-100">
            <div className="flex flex-col items-center text-center">
              <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-full mb-4 animate-pulse-subtle">
                <ShieldAlert size={26} />
              </div>
              <h3 className="font-extrabold text-slate-800 text-lg">Reset to Default Locations?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed max-w-[260px]">
                This will reset your cloud account to the original 37+ Germany default locations, resetting usage counters and custom additions.
              </p>
              
              <div className="flex items-center gap-3 w-full mt-6">
                <button
                  disabled={isResetting}
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="flex-grow py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={isResetting}
                  onClick={confirmReset}
                  className="flex-grow py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {isResetting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Resetting...</span>
                    </>
                  ) : (
                    <span>Reset Data</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
