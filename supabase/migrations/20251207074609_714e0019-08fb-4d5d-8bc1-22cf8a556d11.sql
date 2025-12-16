-- Add visibility column to user_streaks
ALTER TABLE public.user_streaks 
ADD COLUMN is_public boolean NOT NULL DEFAULT false;

-- Create RLS policy for viewing public streaks (leaderboard)
CREATE POLICY "Users can view public streaks"
ON public.user_streaks
FOR SELECT
USING (is_public = true OR auth.uid() = user_id);