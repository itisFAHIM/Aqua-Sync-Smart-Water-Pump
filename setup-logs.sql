-- Run this in your Supabase SQL Editor

-- 1. Create Activity Logs Table
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  type TEXT NOT NULL, -- 'login', 'settings', 'alert', 'data'
  user_email TEXT NOT NULL,
  action TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_type TEXT NOT NULL, -- 'FAILED_LOGIN', 'ROLE_CHANGE', 'PASSWORD_RESET', 'ACCOUNT_DELETED', 'ADMIN_CREATED'
  details TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Enable RLS
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies
-- Allow all authenticated users to read logs (can be restricted to admins later)
CREATE POLICY "Enable read access for authenticated users" ON activity_logs FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert access for authenticated users" ON activity_logs FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable read access for authenticated users" ON audit_logs FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert access for authenticated users" ON audit_logs FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Allow service role full access (needed for our backend route)
CREATE POLICY "Enable full access for service role" ON activity_logs USING (true);
CREATE POLICY "Enable full access for service role" ON audit_logs USING (true);

-- 5. Database Trigger to Auto-Log Logins
CREATE OR REPLACE FUNCTION log_user_login()
RETURNS TRIGGER AS $$
BEGIN
  -- When last_sign_in_at is updated, it indicates a login event
  IF OLD.last_sign_in_at IS DISTINCT FROM NEW.last_sign_in_at AND NEW.last_sign_in_at IS NOT NULL THEN
    INSERT INTO public.activity_logs (type, user_email, action)
    VALUES ('login', NEW.email, 'Logged in securely');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Safely drop existing trigger if present
DROP TRIGGER IF EXISTS on_auth_user_login ON auth.users;

-- Attach trigger to auth.users table
CREATE TRIGGER on_auth_user_login
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION log_user_login();

-- 6. Insert Mock Initial Data so UI is not empty
INSERT INTO activity_logs (type, user_email, action, created_at) VALUES
('settings', 'admin@aquasync.com', 'Updated telemetry interval to 5s', NOW() - INTERVAL '1 hour'),
('alert', 'system', 'System Alert: Low Voltage detected on Pump A', NOW() - INTERVAL '3 hours'),
('data', 'john@doe.com', 'Exported 30-day telemetry report', NOW() - INTERVAL '1 day');

INSERT INTO audit_logs (event_type, details, created_at) VALUES
('FAILED_LOGIN', '3 failed attempts from IP 192.168.1.5', NOW() - INTERVAL '10 minutes'),
('ROLE_CHANGE', 'Admin mff42 granted Admin role to newuser', NOW() - INTERVAL '2 hours'),
('PASSWORD_RESET', 'Password reset requested for owner@example.com', NOW() - INTERVAL '1 day'),
('ACCOUNT_DELETED', 'User olduser was removed by Admin', NOW() - INTERVAL '3 days');
