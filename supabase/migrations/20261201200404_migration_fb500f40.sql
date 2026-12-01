CREATE TABLE IF NOT EXISTS vibez_live (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  is_live boolean NOT NULL DEFAULT false,
  venue_name text,
  lat double precision,
  lng double precision,
  artist_name text,
  sponsor_name text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE vibez_live ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_vibez_live" ON vibez_live FOR SELECT USING (true);
CREATE POLICY "admin_manage_vibez_live" ON vibez_live FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE user_profiles.user_id = auth.uid() AND user_profiles.is_admin = true)
) WITH CHECK (
  EXISTS (SELECT 1 FROM user_profiles WHERE user_profiles.user_id = auth.uid() AND user_profiles.is_admin = true)
);

INSERT INTO vibez_live (id, is_live)
VALUES ('00000000-0000-0000-0000-000000000001', false)
ON CONFLICT (id) DO NOTHING;