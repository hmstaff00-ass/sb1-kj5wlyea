/*
  # Legal Firm Management System - Database Schema
  
  ## Overview
  Complete database setup for Tetuan Hairi & Associates. legal firm management system
  
  ## New Tables
  
  ### 1. `clients`
  Stores client information and case details
  - `id` (uuid, primary key) - Unique client identifier
  - `user_id` (uuid, foreign key) - References auth.users for ownership
  - `name` (text) - Client or company name
  - `phone` (text) - Contact phone number
  - `category` (text) - Case category (PJS, Ofiice, Dokumen Mahkmh, Other)
  - `amount` (numeric) - Fee amount
  - `notes` (text) - Additional notes about the case
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 2. `finance`
  Tracks all financial transactions (income and expenses)
  - `id` (uuid, primary key) - Unique transaction identifier
  - `user_id` (uuid, foreign key) - References auth.users for ownership
  - `date` (date) - Transaction date
  - `category` (text) - Transaction type: 'IN' (income) or 'OUT' (expense)
  - `description` (text) - Transaction description
  - `amount` (numeric) - Transaction amount
  - `created_at` (timestamptz) - Record creation timestamp
  
  ## Security
  
  ### Row Level Security (RLS)
  - Both tables have RLS enabled
  - Users can only access their own data
  - Separate policies for SELECT, INSERT, UPDATE, and DELETE operations
  - All policies verify authentication and ownership via auth.uid()
  
  ## Important Notes
  - All monetary amounts use numeric type for precision
  - Timestamps use timestamptz for timezone awareness
  - Indexes added on user_id and date columns for query performance
  - Default values set where appropriate
*/

-- Create clients table
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  phone text DEFAULT '',
  category text NOT NULL DEFAULT 'PJS',
  amount numeric NOT NULL DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create finance table
CREATE TABLE IF NOT EXISTS finance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  category text NOT NULL CHECK (category IN ('IN', 'OUT')),
  description text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_created_at ON clients(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_finance_user_id ON finance(user_id);
CREATE INDEX IF NOT EXISTS idx_finance_date ON finance(date DESC);

-- Enable Row Level Security
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE finance ENABLE ROW LEVEL SECURITY;

-- RLS Policies for clients table
CREATE POLICY "Users can view own clients"
  ON clients FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clients"
  ON clients FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients"
  ON clients FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients"
  ON clients FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for finance table
CREATE POLICY "Users can view own finance records"
  ON finance FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own finance records"
  ON finance FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own finance records"
  ON finance FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own finance records"
  ON finance FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();