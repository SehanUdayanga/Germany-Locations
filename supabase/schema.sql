-- ==============================================================================
-- Germany Landscapes Database Schema & Security Policies for Supabase
-- ==============================================================================

-- 1. Enable UUID Extension (built into Supabase by default)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create the `locations` table
CREATE TABLE IF NOT EXISTS public.locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    location TEXT DEFAULT 'Germany',
    image_url TEXT,
    category TEXT,
    hashtag_1 TEXT,
    hashtag_2 TEXT,
    is_proven BOOLEAN DEFAULT FALSE,
    is_favorite BOOLEAN DEFAULT FALSE,
    usage_count INTEGER DEFAULT 0,
    last_used TEXT,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    reach INTEGER DEFAULT 0,
    image_prompt TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Performance & Lookup Indexes
CREATE INDEX IF NOT EXISTS idx_locations_user_id ON public.locations(user_id);
CREATE INDEX IF NOT EXISTS idx_locations_user_category ON public.locations(user_id, category);
CREATE INDEX IF NOT EXISTS idx_locations_user_favorite ON public.locations(user_id, is_favorite);
CREATE INDEX IF NOT EXISTS idx_locations_user_usage ON public.locations(user_id, usage_count DESC);
CREATE INDEX IF NOT EXISTS idx_locations_created_at ON public.locations(created_at DESC);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- 5. Row Level Security Policies
-- SELECT: Authenticated users can only view their own locations
CREATE POLICY "Users can view their own locations" 
ON public.locations 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- INSERT: Authenticated users can only insert locations belonging to themselves
CREATE POLICY "Users can insert their own locations" 
ON public.locations 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- UPDATE: Authenticated users can only update their own locations
CREATE POLICY "Users can update their own locations" 
ON public.locations 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- DELETE: Authenticated users can only delete their own locations
CREATE POLICY "Users can delete their own locations" 
ON public.locations 
FOR DELETE 
TO authenticated 
USING (auth.uid() = user_id);

-- 6. Updated Timestamp Trigger Function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update `updated_at` on modification
DROP TRIGGER IF EXISTS set_locations_updated_at ON public.locations;
CREATE TRIGGER set_locations_updated_at
BEFORE UPDATE ON public.locations
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- 7. Enable Realtime on the locations table
ALTER PUBLICATION supabase_realtime ADD TABLE public.locations;
