-- AquaSync Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users/Profiles table (Supabase auth handles auth.users, but we store additional info here)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  phone_number TEXT,
  address TEXT,
  postal_code TEXT,
  role TEXT DEFAULT 'user',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  model TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users(id),
  product_id UUID REFERENCES products(id),
  order_status TEXT DEFAULT 'PENDING',
  total_amount DECIMAL(10,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Devices table (Digital Twin)
CREATE TABLE IF NOT EXISTS devices (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  device_uuid TEXT UNIQUE NOT NULL,
  product_id UUID REFERENCES products(id),
  owner_id UUID REFERENCES auth.users(id),
  activation_status TEXT DEFAULT 'INACTIVE',
  installation_location TEXT,
  firmware_version TEXT DEFAULT '1.0.0',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Device Activations table
CREATE TABLE IF NOT EXISTS device_activations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  device_id UUID REFERENCES devices(id),
  order_id UUID REFERENCES orders(id),
  activation_code TEXT UNIQUE NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  assigned_to_user_id UUID REFERENCES auth.users(id),
  activated_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Telemetry Logs table
CREATE TABLE IF NOT EXISTS telemetry_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  device_uuid TEXT NOT NULL,
  water_level_percent DECIMAL(5,2),
  voltage DECIMAL(5,2),
  motor_status TEXT,
  power_kw DECIMAL(5,2),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Motor Events table
CREATE TABLE IF NOT EXISTS motor_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  device_uuid TEXT NOT NULL,
  event_type TEXT NOT NULL,
  details JSONB,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  device_uuid TEXT NOT NULL,
  message TEXT NOT NULL,
  severity TEXT DEFAULT 'info',
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Maintenance Requests table
CREATE TABLE IF NOT EXISTS maintenance_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  device_uuid TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  description TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  title TEXT NOT NULL,
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert some sample products
INSERT INTO products (name, model, price, description) VALUES
('AquaSync Pro', 'ASP-1000', 299.99, 'Professional smart water pump with advanced monitoring'),
('AquaSync Home', 'ASH-500', 149.99, 'Home smart water pump for residential use'),
('AquaSync Industrial', 'ASI-2000', 599.99, 'Industrial-grade smart water pump for commercial applications');