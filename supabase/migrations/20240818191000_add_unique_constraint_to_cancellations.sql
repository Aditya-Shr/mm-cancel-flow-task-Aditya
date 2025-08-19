-- Add a unique constraint on user_id in the cancellations table
-- This ensures a user can only have one cancellation record at a time,
-- which simplifies the logic for updating cancellation flows.
ALTER TABLE public.cancellations
ADD CONSTRAINT cancellations_user_id_key UNIQUE (user_id);
