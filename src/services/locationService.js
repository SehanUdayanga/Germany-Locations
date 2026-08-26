import { supabase } from '../lib/supabase';

/**
 * Converts database snake_case row to React app camelCase object
 */
export const dbToAppLocation = (row) => {
  if (!row) return null;

  const hashtags = [];
  if (row.hashtag_1) hashtags.push(row.hashtag_1);
  if (row.hashtag_2) hashtags.push(row.hashtag_2);

  return {
    id: row.id,
    userId: row.user_id,
    name: row.name || '',
    location: row.location || 'Germany',
    imageUrl: row.image_url || '',
    category: row.category || 'Historic Town',
    hashtags: hashtags.length > 0 ? hashtags : ['#Germany'],
    isProven: Boolean(row.is_proven),
    isFavorite: Boolean(row.is_favorite),
    usageCount: typeof row.usage_count === 'number' ? row.usage_count : 0,
    lastUsed: row.last_used || null,
    likes: typeof row.likes === 'number' ? row.likes : 0,
    comments: typeof row.comments === 'number' ? row.comments : 0,
    shares: typeof row.shares === 'number' ? row.shares : 0,
    reach: typeof row.reach === 'number' ? row.reach : 0,
    imagePrompt: row.image_prompt || '',
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

/**
 * Converts React app camelCase object or updates into database snake_case payload
 */
export const appToDbLocation = (loc, userId = null) => {
  const payload = {};

  if (userId) payload.user_id = userId;
  if (loc.name !== undefined) payload.name = loc.name;
  if (loc.location !== undefined) payload.location = loc.location;
  if (loc.imageUrl !== undefined) payload.image_url = loc.imageUrl;
  if (loc.category !== undefined) payload.category = loc.category;

  if (loc.hashtags !== undefined && Array.isArray(loc.hashtags)) {
    payload.hashtag_1 = loc.hashtags[0] || '';
    payload.hashtag_2 = loc.hashtags[1] || '';
  } else {
    if (loc.hashtag1 !== undefined) payload.hashtag_1 = loc.hashtag1;
    if (loc.hashtag2 !== undefined) payload.hashtag_2 = loc.hashtag2;
  }

  if (loc.isProven !== undefined) payload.is_proven = Boolean(loc.isProven);
  if (loc.isFavorite !== undefined) payload.is_favorite = Boolean(loc.isFavorite);
  if (loc.usageCount !== undefined) payload.usage_count = parseInt(loc.usageCount, 10) || 0;
  if (loc.lastUsed !== undefined) payload.last_used = loc.lastUsed;
  if (loc.likes !== undefined) payload.likes = parseInt(loc.likes, 10) || 0;
  if (loc.comments !== undefined) payload.comments = parseInt(loc.comments, 10) || 0;
  if (loc.shares !== undefined) payload.shares = parseInt(loc.shares, 10) || 0;
  if (loc.reach !== undefined) payload.reach = parseInt(loc.reach, 10) || 0;
  if (loc.imagePrompt !== undefined) payload.image_prompt = loc.imagePrompt;
  if (loc.notes !== undefined) payload.notes = loc.notes;

  return payload;
};

export const locationService = {
  /**
   * Fetch all locations for the authenticated user
   */
  async getLocations() {
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching locations from Supabase:', error);
      throw error;
    }

    return (data || []).map(dbToAppLocation);
  },

  /**
   * Fetch a single location by ID
   */
  async getLocationById(id) {
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error(`Error fetching location ${id}:`, error);
      throw error;
    }

    return dbToAppLocation(data);
  },

  /**
   * Create a new location in Supabase
   */
  async createLocation(locationData) {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User must be authenticated to create a location.');
    }

    const payload = appToDbLocation(locationData, user.id);
    
    const { data, error } = await supabase
      .from('locations')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('Error creating location in Supabase:', error);
      throw error;
    }

    return dbToAppLocation(data);
  },

  /**
   * Update an existing location in Supabase
   */
  async updateLocation(id, updates) {
    const payload = appToDbLocation(updates);

    const { data, error } = await supabase
      .from('locations')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error updating location ${id}:`, error);
      throw error;
    }

    return dbToAppLocation(data);
  },

  /**
   * Delete a location from Supabase
   */
  async deleteLocation(id) {
    const { error } = await supabase
      .from('locations')
      .delete()
      .eq('id', id);

    if (error) {
      console.error(`Error deleting location ${id}:`, error);
      throw error;
    }

    return true;
  },

  /**
   * Increment usage count and update last_used date
   */
  async incrementUsage(id, currentCount = 0) {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const { data, error } = await supabase
      .from('locations')
      .update({
        usage_count: (currentCount || 0) + 1,
        last_used: today
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error incrementing usage for location ${id}:`, error);
      throw error;
    }

    return dbToAppLocation(data);
  },

  /**
   * Toggle favorite status
   */
  async toggleFavorite(id, currentFavoriteStatus) {
    const { data, error } = await supabase
      .from('locations')
      .update({
        is_favorite: !currentFavoriteStatus
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error toggling favorite for location ${id}:`, error);
      throw error;
    }

    return dbToAppLocation(data);
  },

  /**
   * Update social performance metrics
   */
  async updatePerformance(id, performanceData) {
    const payload = {
      likes: parseInt(performanceData.likes, 10) || 0,
      comments: parseInt(performanceData.comments, 10) || 0,
      shares: parseInt(performanceData.shares, 10) || 0,
      reach: parseInt(performanceData.reach, 10) || 0,
    };

    if (performanceData.isProven !== undefined) {
      payload.is_proven = Boolean(performanceData.isProven);
    }

    const { data, error } = await supabase
      .from('locations')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error updating performance for location ${id}:`, error);
      throw error;
    }

    return dbToAppLocation(data);
  },

  /**
   * Seed default JSON locations for a newly registered user if they have 0 locations
   */
  async seedInitialLocationsIfEmpty(defaultList) {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return false;

    // Check if user already has any locations
    const { count, error: countError } = await supabase
      .from('locations')
      .select('id', { count: 'exact', head: true });

    if (countError) {
      console.error('Error checking existing location count:', countError);
      return false;
    }

    if (count && count > 0) {
      // User already has records, do not reseed
      return false;
    }

    // Seed records
    const payloads = defaultList.map(item => ({
      user_id: user.id,
      name: item.name,
      location: item.location || 'Germany',
      image_url: item.imageUrl,
      category: item.category || 'Historic Town',
      hashtag_1: Array.isArray(item.hashtags) ? item.hashtags[0] || '' : '',
      hashtag_2: Array.isArray(item.hashtags) ? item.hashtags[1] || '' : '',
      is_proven: Boolean(item.isProven),
      is_favorite: Boolean(item.isFavorite),
      usage_count: item.usageCount || 0,
      last_used: item.lastUsed || null,
      likes: item.likes || 0,
      comments: item.comments || 0,
      shares: item.shares || 0,
      reach: item.reach || 0,
      image_prompt: item.imagePrompt || '',
      notes: item.notes || ''
    }));

    // Insert in batches of 25 to ensure reliable network delivery
    const batchSize = 25;
    for (let i = 0; i < payloads.length; i += batchSize) {
      const batch = payloads.slice(i, i + batchSize);
      const { error: insertError } = await supabase.from('locations').insert(batch);
      if (insertError) {
        console.error('Error inserting seed batch:', insertError);
        throw insertError;
      }
    }

    return true;
  },

  /**
   * Export all user locations as JSON backup
   */
  async exportBackup() {
    const { data: { user } } = await supabase.auth.getUser();
    const locations = await this.getLocations();

    const backupData = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      userEmail: user?.email || 'user',
      totalCount: locations.length,
      locations: locations
    };

    return backupData;
  },

  /**
   * Import locations from backup JSON
   */
  async importBackup(parsedJson, existingLocations = []) {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('You must be logged in to import data.');
    }

    let itemsToImport = [];

    // Support both new export format (version 2.0.0 with locations array) and legacy format
    if (Array.isArray(parsedJson.locations)) {
      itemsToImport = parsedJson.locations;
    } else if (Array.isArray(parsedJson)) {
      itemsToImport = parsedJson;
    } else if (parsedJson.germanyLocations) {
      try {
        itemsToImport = typeof parsedJson.germanyLocations === 'string' 
          ? JSON.parse(parsedJson.germanyLocations) 
          : parsedJson.germanyLocations;
      } catch (e) {
        itemsToImport = [];
      }
    }

    if (!Array.isArray(itemsToImport) || itemsToImport.length === 0) {
      throw new Error('No valid location records found in the backup file.');
    }

    const existingNames = new Set(
      existingLocations.map(l => l.name.toLowerCase().trim())
    );

    let importedCount = 0;
    let skippedCount = 0;
    let rejectedCount = 0;

    const validPayloads = [];

    for (const item of itemsToImport) {
      if (!item || !item.name || !item.imageUrl) {
        rejectedCount++;
        continue;
      }

      const normalizedName = item.name.toLowerCase().trim();
      if (existingNames.has(normalizedName)) {
        skippedCount++;
        continue;
      }

      // Add to set to prevent duplicate entries within the file itself
      existingNames.add(normalizedName);

      const dbRow = {
        user_id: user.id,
        name: item.name.trim(),
        location: item.location ? item.location.trim() : 'Germany',
        image_url: item.imageUrl || item.image_url,
        category: item.category || 'Historic Town',
        hashtag_1: Array.isArray(item.hashtags) ? item.hashtags[0] : (item.hashtag_1 || item.hashtag1 || ''),
        hashtag_2: Array.isArray(item.hashtags) ? item.hashtags[1] : (item.hashtag_2 || item.hashtag2 || ''),
        is_proven: Boolean(item.isProven || item.is_proven),
        is_favorite: Boolean(item.isFavorite || item.is_favorite),
        usage_count: parseInt(item.usageCount || item.usage_count, 10) || 0,
        last_used: item.lastUsed || item.last_used || null,
        likes: parseInt(item.likes, 10) || 0,
        comments: parseInt(item.comments, 10) || 0,
        shares: parseInt(item.shares, 10) || 0,
        reach: parseInt(item.reach, 10) || 0,
        image_prompt: item.imagePrompt || item.image_prompt || '',
        notes: item.notes || ''
      };

      validPayloads.push(dbRow);
    }

    if (validPayloads.length > 0) {
      const batchSize = 25;
      for (let i = 0; i < validPayloads.length; i += batchSize) {
        const batch = validPayloads.slice(i, i + batchSize);
        const { error } = await supabase.from('locations').insert(batch);
        if (error) {
          console.error('Error importing batch:', error);
          throw error;
        }
      }
      importedCount = validPayloads.length;
    }

    return {
      importedCount,
      skippedCount,
      rejectedCount
    };
  }
};
