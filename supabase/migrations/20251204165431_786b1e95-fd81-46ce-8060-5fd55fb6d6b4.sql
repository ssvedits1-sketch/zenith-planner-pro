-- Add recurrence_type and reminder_datetime to tasks table
ALTER TABLE public.tasks 
ADD COLUMN IF NOT EXISTS recurrence_type text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS reminder_datetime timestamp with time zone DEFAULT NULL;