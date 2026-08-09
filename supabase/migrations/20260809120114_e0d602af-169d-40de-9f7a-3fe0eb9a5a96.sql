-- ============ TABLES ============
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  full_name text,
  phone text,
  avatar_url text,
  membership_tier text NOT NULL DEFAULT 'free',
  allergies text[] NOT NULL DEFAULT '{}',
  chronic_conditions text[] NOT NULL DEFAULT '{}',
  preferred_language text NOT NULL DEFAULT 'English',
  emergency_contact text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_own" ON public.profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  composition text,
  manufacturer text,
  form text,
  uses text,
  side_effects text,
  dosage_info text,
  is_generic boolean NOT NULL DEFAULT false,
  salt_composition_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.medicines TO authenticated, anon;
GRANT ALL ON public.medicines TO service_role;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medicines_read" ON public.medicines FOR SELECT TO authenticated, anon USING (true);

CREATE TABLE public.pharmacies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text,
  address text,
  latitude float8,
  longitude float8,
  opening_hours text,
  rating numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pharmacies TO authenticated, anon;
GRANT ALL ON public.pharmacies TO service_role;
ALTER TABLE public.pharmacies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pharmacies_read" ON public.pharmacies FOR SELECT TO authenticated, anon USING (true);

CREATE TABLE public.medicine_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id uuid NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
  pharmacy_id uuid NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
  price numeric NOT NULL,
  stock_status text NOT NULL DEFAULT 'in_stock',
  delivery_time text,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX medicine_prices_medicine_idx ON public.medicine_prices (medicine_id, recorded_at DESC);
GRANT SELECT ON public.medicine_prices TO authenticated, anon;
GRANT ALL ON public.medicine_prices TO service_role;
ALTER TABLE public.medicine_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medicine_prices_read" ON public.medicine_prices FOR SELECT TO authenticated, anon USING (true);

CREATE TABLE public.tracked_medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  medicine_id uuid NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
  target_price numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, medicine_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tracked_medicines TO authenticated;
GRANT ALL ON public.tracked_medicines TO service_role;
ALTER TABLE public.tracked_medicines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tracked_own" ON public.tracked_medicines FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.price_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  medicine_id uuid NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
  target_price numeric NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  triggered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.price_alerts TO authenticated;
GRANT ALL ON public.price_alerts TO service_role;
ALTER TABLE public.price_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "alerts_own" ON public.price_alerts FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.medicine_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  medicine_id uuid REFERENCES public.medicines(id) ON DELETE SET NULL,
  dose text,
  frequency text,
  time_of_day time,
  repeat_days text[] NOT NULL DEFAULT '{}',
  is_taken_today boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medicine_reminders TO authenticated;
GRANT ALL ON public.medicine_reminders TO service_role;
ALTER TABLE public.medicine_reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reminders_own" ON public.medicine_reminders FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.prescriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  image_url text,
  extracted_medicines jsonb NOT NULL DEFAULT '[]'::jsonb,
  confidence_score numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prescriptions TO authenticated;
GRANT ALL ON public.prescriptions TO service_role;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "prescriptions_own" ON public.prescriptions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.search_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  medicine_id uuid REFERENCES public.medicines(id) ON DELETE CASCADE,
  searched_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.search_history TO authenticated;
GRANT ALL ON public.search_history TO service_role;
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "history_own" ON public.search_history FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.chat_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_conversations TO authenticated;
GRANT ALL ON public.chat_conversations TO service_role;
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "conversations_own" ON public.chat_conversations FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.chat_conversations(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messages_own" ON public.chat_messages FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.chat_conversations c WHERE c.id = conversation_id AND c.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.chat_conversations c WHERE c.id = conversation_id AND c.user_id = auth.uid()));

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notifications_own" ON public.notifications FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ NEW USER TRIGGER ============
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'avatar_url',
    NEW.raw_user_meta_data ->> 'phone'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ NEARBY PHARMACIES (haversine) ============
CREATE OR REPLACE FUNCTION public.nearby_pharmacies(user_lat float8, user_lng float8)
RETURNS TABLE (
  id uuid, name text, logo_url text, address text,
  latitude float8, longitude float8, opening_hours text, rating numeric,
  distance_km float8
)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT p.id, p.name, p.logo_url, p.address, p.latitude, p.longitude, p.opening_hours, p.rating,
    6371 * 2 * asin(sqrt(
      power(sin(radians(p.latitude - user_lat) / 2), 2) +
      cos(radians(user_lat)) * cos(radians(p.latitude)) *
      power(sin(radians(p.longitude - user_lng) / 2), 2)
    )) AS distance_km
  FROM public.pharmacies p
  ORDER BY distance_km ASC;
$$;
GRANT EXECUTE ON FUNCTION public.nearby_pharmacies(float8, float8) TO authenticated, anon;

-- ============ DAILY REMINDER RESET ============
CREATE OR REPLACE FUNCTION public.reset_reminders_daily()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.medicine_reminders SET is_taken_today = false WHERE is_taken_today = true;
$$;
REVOKE EXECUTE ON FUNCTION public.reset_reminders_daily() FROM PUBLIC, anon, authenticated;

CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('reset-medicine-reminders', '0 0 * * *', $$SELECT public.reset_reminders_daily();$$);

-- ============ SEED: PHARMACIES ============
INSERT INTO public.pharmacies (id, name, address, latitude, longitude, opening_hours, rating) VALUES
('11111111-1111-4111-8111-000000000001','Apollo Pharmacy','NH-44 Service Road, Devanahalli, Karnataka 562110',13.2481,77.7123,'8:00 AM – 11:00 PM',4.6),
('11111111-1111-4111-8111-000000000002','MedPlus','Main Bazaar Street, Devanahalli, Karnataka 562110',13.2402,77.7056,'9:00 AM – 10:00 PM',4.3),
('11111111-1111-4111-8111-000000000003','NetMeds Store','Vijayapura Road, Devanahalli, Karnataka 562110',13.2295,77.7188,'9:30 AM – 9:30 PM',4.1),
('11111111-1111-4111-8111-000000000004','PharmEasy Hub','Airport Road, Bettakote, Devanahalli, Karnataka 562110',13.2664,77.6981,'24 Hours',4.4),
('11111111-1111-4111-8111-000000000005','1mg Health Store','Chikkaballapura Road, Devanahalli, Karnataka 562110',13.2570,77.7302,'8:30 AM – 10:30 PM',4.5);

-- ============ SEED: MEDICINES ============
INSERT INTO public.medicines (id, name, composition, manufacturer, form, uses, side_effects, dosage_info, is_generic, salt_composition_id) VALUES
('22222222-2222-4222-8222-000000000001','Dolo 650','Paracetamol 650mg','Micro Labs','Tablet','Fever, mild to moderate pain relief','Nausea, rash (rare)','1 tablet every 6 hours after food',false,'33333333-3333-4333-8333-000000000001'),
('22222222-2222-4222-8222-000000000002','Crocin Advance','Paracetamol 500mg','GSK','Tablet','Fever and headache','Nausea, stomach upset','1 tablet every 6 hours',false,'33333333-3333-4333-8333-000000000001'),
('22222222-2222-4222-8222-000000000003','Paracetamol 650','Paracetamol 650mg','Cipla','Tablet','Fever, pain relief','Nausea (rare)','1 tablet every 6 hours after food',true,'33333333-3333-4333-8333-000000000001'),
('22222222-2222-4222-8222-000000000004','Augmentin 625 Duo','Amoxicillin 500mg + Clavulanic Acid 125mg','GSK','Tablet','Bacterial infections','Diarrhoea, nausea','1 tablet twice daily for 5 days',false,'33333333-3333-4333-8333-000000000002'),
('22222222-2222-4222-8222-000000000005','Amoxiclav 625','Amoxicillin 500mg + Clavulanic Acid 125mg','Sun Pharma','Tablet','Bacterial infections','Diarrhoea, rash','1 tablet twice daily for 5 days',true,'33333333-3333-4333-8333-000000000002'),
('22222222-2222-4222-8222-000000000006','Azithral 500','Azithromycin 500mg','Alembic','Tablet','Respiratory and skin infections','Abdominal pain, nausea','1 tablet daily for 3 days',false,'33333333-3333-4333-8333-000000000003'),
('22222222-2222-4222-8222-000000000007','Azithromycin 500','Azithromycin 500mg','Cipla','Tablet','Bacterial infections','Nausea, diarrhoea','1 tablet daily for 3 days',true,'33333333-3333-4333-8333-000000000003'),
('22222222-2222-4222-8222-000000000008','Pan 40','Pantoprazole 40mg','Alkem','Tablet','Acidity, GERD, ulcers','Headache, dizziness','1 tablet before breakfast',false,'33333333-3333-4333-8333-000000000004'),
('22222222-2222-4222-8222-000000000009','Pantoprazole 40','Pantoprazole 40mg','Torrent','Tablet','Acid reflux','Headache','1 tablet before breakfast',true,'33333333-3333-4333-8333-000000000004'),
('22222222-2222-4222-8222-000000000010','Montek LC','Montelukast 10mg + Levocetirizine 5mg','Sun Pharma','Tablet','Allergy, allergic rhinitis','Drowsiness, dry mouth','1 tablet at night',false,'33333333-3333-4333-8333-000000000005'),
('22222222-2222-4222-8222-000000000011','Montelukast + Levocetirizine','Montelukast 10mg + Levocetirizine 5mg','Zydus','Tablet','Allergy relief','Drowsiness','1 tablet at night',true,'33333333-3333-4333-8333-000000000005'),
('22222222-2222-4222-8222-000000000012','Glycomet 500','Metformin 500mg','USV','Tablet','Type 2 diabetes','Nausea, metallic taste','1 tablet twice daily with meals',false,'33333333-3333-4333-8333-000000000006'),
('22222222-2222-4222-8222-000000000013','Metformin 500','Metformin 500mg','Cipla','Tablet','Type 2 diabetes','Stomach upset','1 tablet twice daily with meals',true,'33333333-3333-4333-8333-000000000006'),
('22222222-2222-4222-8222-000000000014','Shelcal 500','Calcium Carbonate 500mg + Vitamin D3','Torrent','Tablet','Calcium deficiency, bone health','Constipation','1 tablet daily after food',false,'33333333-3333-4333-8333-000000000007'),
('22222222-2222-4222-8222-000000000015','Calcium + Vitamin D3','Calcium Carbonate 500mg + Vitamin D3','Mankind','Tablet','Bone health','Constipation','1 tablet daily after food',true,'33333333-3333-4333-8333-000000000007'),
('22222222-2222-4222-8222-000000000016','Zerodol SP','Aceclofenac 100mg + Paracetamol 325mg + Serratiopeptidase 15mg','Ipca','Tablet','Pain and inflammation','Gastric irritation','1 tablet twice daily after food',false,'33333333-3333-4333-8333-000000000008'),
('22222222-2222-4222-8222-000000000017','Aceclofenac + Paracetamol','Aceclofenac 100mg + Paracetamol 325mg','Intas','Tablet','Pain and inflammation','Gastric irritation','1 tablet twice daily after food',true,'33333333-3333-4333-8333-000000000008'),
('22222222-2222-4222-8222-000000000018','Benadryl Cough Syrup','Diphenhydramine + Ammonium Chloride','J&J','Syrup','Cough relief','Drowsiness','10ml three times a day',false,'33333333-3333-4333-8333-000000000009');

-- ============ SEED: CURRENT PRICES ============
INSERT INTO public.medicine_prices (medicine_id, pharmacy_id, price, stock_status, delivery_time, recorded_at)
SELECT m.id, p.id,
  ROUND((base.v * (1 + ((('x' || substr(md5(m.id::text || p.id::text),1,4))::bit(16)::int % 220 - 110) / 1000.0)))::numeric, 2),
  CASE WHEN (('x' || substr(md5(p.id::text || m.id::text),1,4))::bit(16)::int % 17) = 0 THEN 'out_of_stock' ELSE 'in_stock' END,
  CASE WHEN p.name = 'PharmEasy Hub' THEN 'Same day' WHEN p.name = 'Apollo Pharmacy' THEN '2 hours' ELSE '1-2 days' END,
  now()
FROM public.medicines m
CROSS JOIN public.pharmacies p
CROSS JOIN LATERAL (SELECT CASE
  WHEN m.is_generic THEN 30 + (('x' || substr(md5(m.name),1,4))::bit(16)::int % 60)
  ELSE 90 + (('x' || substr(md5(m.name),1,4))::bit(16)::int % 180) END::numeric AS v) base;

-- ============ SEED: 90 DAYS OF PRICE HISTORY ============
INSERT INTO public.medicine_prices (medicine_id, pharmacy_id, price, stock_status, delivery_time, recorded_at)
SELECT cur.medicine_id, cur.pharmacy_id,
  ROUND((cur.price * (1 + (d * 0.0012) + ((('x' || substr(md5(cur.id::text || d::text),1,4))::bit(16)::int % 60 - 30) / 1000.0)))::numeric, 2),
  'in_stock', cur.delivery_time, now() - (d || ' days')::interval
FROM public.medicine_prices cur
CROSS JOIN generate_series(10, 90, 10) AS d;