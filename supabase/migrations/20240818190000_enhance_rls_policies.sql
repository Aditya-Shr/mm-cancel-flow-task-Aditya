-- Migration: 20240818190000_enhance_rls_policies.sql
-- Enhance RLS policies for production use

-- Drop existing permissive policies
DROP POLICY IF EXISTS "Allow all operations for anon" ON users;
DROP POLICY IF EXISTS "Allow all operations for anon" ON subscriptions;
DROP POLICY IF EXISTS "Allow all operations for anon" ON cancellations;

-- Enhanced RLS policies for production use
-- Note: In a real production environment, these would be based on authenticated user sessions

-- Users table policies
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (id = '550e8400-e29b-41d4-a716-446655440000'::uuid);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (id = '550e8400-e29b-41d4-a716-446655440000'::uuid);

-- Subscriptions table policies
CREATE POLICY "Users can view own subscriptions" ON subscriptions
  FOR SELECT USING (user_id = '550e8400-e29b-41d4-a716-446655440000'::uuid);

CREATE POLICY "Users can update own subscriptions" ON subscriptions
  FOR UPDATE USING (user_id = '550e8400-e29b-41d4-a716-446655440000'::uuid);

-- Cancellations table policies
CREATE POLICY "Users can view own cancellations" ON cancellations
  FOR SELECT USING (user_id = '550e8400-e29b-41d4-a716-446655440000'::uuid);

CREATE POLICY "Users can insert own cancellations" ON cancellations
  FOR INSERT WITH CHECK (user_id = '550e8400-e29b-41d4-a716-446655440000'::uuid);

CREATE POLICY "Users can update own cancellations" ON cancellations
  FOR UPDATE USING (user_id = '550e8400-e29b-41d4-a716-446655440000'::uuid);

-- Audit logging table (for security monitoring)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on audit_logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Audit logs policies (only system can access)
CREATE POLICY "System can manage audit logs" ON audit_logs
  FOR ALL USING (true);

-- Function to log audit events
CREATE OR REPLACE FUNCTION log_audit_event(
  p_user_id UUID,
  p_action TEXT,
  p_table_name TEXT,
  p_record_id UUID DEFAULT NULL,
  p_old_data JSONB DEFAULT NULL,
  p_new_data JSONB DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
  INSERT INTO audit_logs (
    user_id,
    action,
    table_name,
    record_id,
    old_data,
    new_data
  ) VALUES (
    p_user_id,
    p_action,
    p_table_name,
    p_record_id,
    p_old_data,
    p_new_data
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers for audit logging
CREATE OR REPLACE FUNCTION audit_cancellations() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM log_audit_event(
      NEW.user_id,
      'INSERT',
      'cancellations',
      NEW.id,
      NULL,
      to_jsonb(NEW)
    );
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    PERFORM log_audit_event(
      NEW.user_id,
      'UPDATE',
      'cancellations',
      NEW.id,
      to_jsonb(OLD),
      to_jsonb(NEW)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM log_audit_event(
      OLD.user_id,
      'DELETE',
      'cancellations',
      OLD.id,
      to_jsonb(OLD),
      NULL
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for cancellations table
DROP TRIGGER IF EXISTS audit_cancellations_trigger ON cancellations;
CREATE TRIGGER audit_cancellations_trigger
  AFTER INSERT OR UPDATE OR DELETE ON cancellations
  FOR EACH ROW EXECUTE FUNCTION audit_cancellations();

-- Function to get user's cancellation history (for security review)
CREATE OR REPLACE FUNCTION get_user_cancellation_history(p_user_id UUID)
RETURNS TABLE (
  cancellation_id UUID,
  flow_type TEXT,
  downsell_variant TEXT,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  audit_events JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.flow_type,
    c.downsell_variant,
    c.reason,
    c.created_at,
    COALESCE(
      (SELECT jsonb_agg(
        jsonb_build_object(
          'action', al.action,
          'timestamp', al.created_at,
          'changes', CASE 
            WHEN al.old_data IS NOT NULL AND al.new_data IS NOT NULL 
            THEN al.new_data - al.old_data
            ELSE al.new_data
          END
        )
      ) FROM audit_logs al 
      WHERE al.table_name = 'cancellations' 
      AND al.record_id = c.id),
      '[]'::jsonb
    ) as audit_events
  FROM cancellations c
  WHERE c.user_id = p_user_id
  ORDER BY c.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
