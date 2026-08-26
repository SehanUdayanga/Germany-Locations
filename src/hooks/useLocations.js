import { useState, useEffect, useCallback, useRef } from 'react';
import initialLocations from '../data/locations.json';
import { supabase } from '../lib/supabase';
import { locationService, dbToAppLocation } from '../services/locationService';

export const useLocations = (user = null) => {
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Monitor network online/offline state
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch locations from Supabase
  const loadLocations = useCallback(async (isInitial = false) => {
    if (!user) {
      setLocations([]);
      setIsLoading(false);
      return;
    }

    if (isInitial) {
      setIsLoading(true);
    }
    setError(null);

    try {
      let data = await locationService.getLocations();

      // If user has no locations yet, seed initial default locations safely
      if (data.length === 0) {
        const seeded = await locationService.seedInitialLocationsIfEmpty(initialLocations);
        if (seeded) {
          data = await locationService.getLocations();
        }
      }

      setLocations(data);
    } catch (err) {
      console.error('Failed to load locations from Supabase:', err);
      setError('Unable to load your locations from the cloud. Please check your internet connection.');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Initial load when user changes
  useEffect(() => {
    loadLocations(true);
  }, [loadLocations]);

  // Realtime synchronization listener via Supabase Realtime
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('public:locations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'locations'
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newLoc = dbToAppLocation(payload.new);
            setLocations((prev) => {
              // Avoid duplicates if already present
              if (prev.some((item) => item.id === newLoc.id)) return prev;
              return [newLoc, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            const updatedLoc = dbToAppLocation(payload.new);
            setLocations((prev) =>
              prev.map((item) => (item.id === updatedLoc.id ? updatedLoc : item))
            );
          } else if (payload.eventType === 'DELETE') {
            const deletedId = payload.old.id;
            setLocations((prev) => prev.filter((item) => item.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Add new location
  const addLocation = async (newLoc) => {
    setIsSaving(true);
    setError(null);
    try {
      const created = await locationService.createLocation(newLoc);
      setLocations((prev) => {
        if (prev.some((item) => item.id === created.id)) return prev;
        return [created, ...prev];
      });
      return created;
    } catch (err) {
      console.error('Error adding location:', err);
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  // Update existing location
  const updateLocation = async (id, updatedFields) => {
    setIsSaving(true);
    setError(null);
    try {
      // Optimistic update
      setLocations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
      );
      const updated = await locationService.updateLocation(id, updatedFields);
      setLocations((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      return updated;
    } catch (err) {
      console.error(`Error updating location ${id}:`, err);
      // Revert/refresh on failure
      loadLocations(false);
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle favorite
  const toggleFavorite = async (id) => {
    const target = locations.find((l) => l.id === id);
    if (!target) return;

    const newFavStatus = !target.isFavorite;

    // Optimistic UI update
    setLocations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isFavorite: newFavStatus } : item))
    );

    try {
      await locationService.toggleFavorite(id, target.isFavorite);
    } catch (err) {
      console.error(`Error toggling favorite for location ${id}:`, err);
      // Revert on failure
      setLocations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isFavorite: target.isFavorite } : item))
      );
      throw err;
    }
  };

  // Mark location as used (increments usageCount and updates lastUsed)
  const markAsUsed = async (id) => {
    const target = locations.find((l) => l.id === id);
    if (!target) return;

    const currentCount = target.usageCount || 0;
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Optimistic update
    setLocations((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, usageCount: currentCount + 1, lastUsed: today }
          : item
      )
    );

    try {
      await locationService.incrementUsage(id, currentCount);
    } catch (err) {
      console.error(`Error marking location ${id} as used:`, err);
      loadLocations(false);
      throw err;
    }
  };

  // Delete location
  const deleteLocation = async (id) => {
    setIsSaving(true);
    setError(null);

    // Optimistic removal
    const previous = [...locations];
    setLocations((prev) => prev.filter((item) => item.id !== id));

    try {
      await locationService.deleteLocation(id);
    } catch (err) {
      console.error(`Error deleting location ${id}:`, err);
      setLocations(previous); // Revert
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  // Reset all data in Supabase (clears current items and reseeds initial default locations)
  const resetAllData = async () => {
    setIsSaving(true);
    setIsLoading(true);
    try {
      // Delete all locations for current user
      for (const loc of locations) {
        await locationService.deleteLocation(loc.id);
      }
      // Reseed with default locations
      await locationService.seedInitialLocationsIfEmpty(initialLocations);
      await loadLocations(false);
    } catch (err) {
      console.error('Error resetting data:', err);
      throw err;
    } finally {
      setIsSaving(false);
      setIsLoading(false);
    }
  };

  // Export JSON backup
  const exportBackup = async () => {
    return await locationService.exportBackup();
  };

  // Import JSON backup
  const importBackup = async (parsedJson) => {
    setIsSaving(true);
    try {
      const result = await locationService.importBackup(parsedJson, locations);
      await loadLocations(false);
      return result;
    } catch (err) {
      console.error('Error importing backup:', err);
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  return {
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
    importBackup,
    refreshLocations: () => loadLocations(false)
  };
};
