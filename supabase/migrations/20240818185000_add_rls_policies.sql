-- Migration: 20240818185000_add_rls_policies.sql
-- Add RLS policies to allow application operations

-- Allow all operations for the anon role (for development/testing)
-- In production, these would be more restrictive

-- Users table policies
CREATE POLICY "Allow all operations for anon" ON users
  FOR ALL USING (true) WITH CHECK (true);

-- Subscriptions table policies  
CREATE POLICY "Allow all operations for anon" ON subscriptions
  FOR ALL USING (true) WITH CHECK (true);

-- Cancellations table policies
CREATE POLICY "Allow all operations for anon" ON cancellations
  FOR ALL USING (true) WITH CHECK (true);
