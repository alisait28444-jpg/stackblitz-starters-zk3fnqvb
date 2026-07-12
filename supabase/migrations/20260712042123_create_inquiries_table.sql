
/*
# Create inquiries table

1. New Tables
- `inquiries`
  - `id` (uuid, primary key)
  - `name` (text) - customer name
  - `phone` (text) - customer phone number
  - `event_date` (text) - date of the catering event
  - `guest_count` (integer) - number of guests
  - `notes` (text) - menu/items ordered or special requests
  - `created_at` (timestamptz) - submission timestamp

2. Security
- Enable RLS on `inquiries`.
- Allow anon + authenticated full CRUD (single-tenant admin dashboard, no sign-in required).
*/

CREATE TABLE IF NOT EXISTS inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  phone text,
  event_date text,
  guest_count integer DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_inquiries" ON inquiries;
CREATE POLICY "anon_select_inquiries" ON inquiries FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_inquiries" ON inquiries;
CREATE POLICY "anon_insert_inquiries" ON inquiries FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_inquiries" ON inquiries;
CREATE POLICY "anon_update_inquiries" ON inquiries FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_inquiries" ON inquiries;
CREATE POLICY "anon_delete_inquiries" ON inquiries FOR DELETE
TO anon, authenticated USING (true);
