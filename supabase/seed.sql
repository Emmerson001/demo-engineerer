-- ====================================================================
-- BUILDPRO ENGINEERING & CONSTRUCTION - SUPABASE SEED DATA
-- ====================================================================

-- 1. SEED INITIAL ADMIN & DEMO CLIENT
-- Passwords below are hashed representations of "Admin123!" and "Client123!" using bcryptjs (salt rounds 10)
INSERT INTO public.users (id, full_name, email, phone, password_hash, role, address)
VALUES 
('a1000000-0000-0000-0000-000000000001', 'BuildPro Admin', 'admin@buildpro.ng', '+234 801 234 5678', '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQOEg615l.E54Xy.mU0hW', 'admin', 'Plot 10, Victoria Island, Lagos, Nigeria'),
('c1000000-0000-0000-0000-000000000002', 'Chief Emeka Okafor', 'emeka@example.ng', '+234 802 987 6543', '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQOEg615l.E54Xy.mU0hW', 'client', 'Banana Island, Ikoyi, Lagos, Nigeria')
ON CONFLICT (email) DO NOTHING;

-- 2. SEED SERVICES (9 Core Offerings)
INSERT INTO public.services (id, name, slug, category, description, image_url, starting_price, price_type, duration_estimate)
VALUES 
('s1000000-0000-0000-0000-000000000001', 'House Construction', 'house-construction', 'Building', 'Turnkey residential house construction from foundation to premium finishing, tailored for Nigerian climates and soil conditions.', 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80', 25000000.00, 'Starting From', '6-12 Months'),
('s1000000-0000-0000-0000-000000000002', 'Swimming Pool Construction', 'swimming-pool-construction', 'Pools', 'Engineering custom underground and infinity swimming pools equipped with advanced water filtration and LED lighting.', 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80', 8500000.00, 'Starting From', '1-3 Months'),
('s1000000-0000-0000-0000-000000000003', 'Architectural Design', 'architectural-design', 'Design', '2D floor plans, 3D architectural renders, site planning, and complete approval-ready structural drawings.', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', 1500000.00, 'Starting From', '2-4 Weeks'),
('s1000000-0000-0000-0000-000000000004', 'Structural Engineering', 'structural-engineering', 'Engineering', 'Foundation integrity analysis, soil testing, reinforced concrete structural design, and load calculations.', 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80', 2000000.00, 'Starting From', '2-6 Weeks'),
('s1000000-0000-0000-0000-000000000005', 'Building Renovations', 'building-renovations', 'Renovation', 'Complete exterior redesign, structural remodeling, spatial expansion, and modern facelift for existing buildings.', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80', 5000000.00, 'Starting From', '1-4 Months'),
('s1000000-0000-0000-0000-000000000006', 'Roofing', 'roofing', 'Roofing', 'Installation of stone-coated roofing tiles, Gerard roofs, aluminium step-tiles, and wooden structural trusses.', 'https://images.unsplash.com/photo-1628744876497-eb30460be9f6?auto=format&fit=crop&w=800&q=80', 3500000.00, 'Starting From', '1-3 Weeks'),
('s1000000-0000-0000-0000-000000000007', 'Plumbing Installation', 'plumbing-installation', 'MEP', 'Industrial and residential plumbing, water treatment plant setup, sewage management, and luxury sanitary fittings.', 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80', 1800000.00, 'Starting From', '1-3 Weeks'),
('s1000000-0000-0000-0000-000000000008', 'Electrical & Solar Installation', 'electrical-installation', 'MEP', 'Complete conduit wiring, smart home automation, high-capacity inverter & solar power engineering.', 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80', 2500000.00, 'Starting From', '1-3 Weeks'),
('s1000000-0000-0000-0000-000000000009', 'Landscaping & Outdoor Design', 'landscaping', 'Outdoors', 'Interlocking stone paving, green lawn turfing, automated perimeter gate installation, and outdoor lighting.', 'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=800&q=80', 2200000.00, 'Starting From', '2-4 Weeks')
ON CONFLICT (id) DO NOTHING;

-- 3. SEED STRUCTURES (Houses, Pools, Commercial Packages with Nigerian ₦ Prices)
INSERT INTO public.structures (
    id, service_id, name, slug, description, structure_type, bedrooms, bathrooms, floors, 
    estimated_area, base_price, image_url, gallery, features, architectural_details, estimated_duration
)
VALUES 
(
    'r1000000-0000-0000-0000-000000000001',
    's1000000-0000-0000-0000-000000000001',
    '2 Bedroom Bungalow',
    '2-bedroom-bungalow',
    'Compact modern two-bedroom residential bungalow suitable for small families or rental investments. Features spacious living room, ensuite bedrooms, and modern kitchen layout.',
    'Residential', 2, 3, 1, '220 sqm', 25000000.00,
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    '["https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80"]'::jsonb,
    '["Ensuite Bedrooms", "Spacious Kitchen", "Dining Area", "Pop Ceiling", "Interlocked Car Park", "Borehole & Water Tank"]'::jsonb,
    '{"roof_type": "Gerard Stone Coated", "foundation": "Raft Foundation", "plot_recommendation": "Half Plot (300 sqm)"}'::jsonb,
    '6-8 Months'
),
(
    'r1000000-0000-0000-0000-000000000002',
    's1000000-0000-0000-0000-000000000001',
    '3 Bedroom Bungalow',
    '3-bedroom-bungalow',
    'Elegant 3-bedroom detached bungalow with anteroom, spacious family lounge, ensuite bedrooms, store, and laundry section.',
    'Residential', 3, 4, 1, '320 sqm', 35000000.00,
    'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
    '["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"]'::jsonb,
    '["Anteroom", "Visitor Restroom", "Walk-in Closet", "Spacious Veranda", "Ample Parking Space"]'::jsonb,
    '{"roof_type": "Aluminium Step-Tile", "foundation": "Strip / Raft Foundation", "plot_recommendation": "Full Plot (600 sqm)"}'::jsonb,
    '7-9 Months'
),
(
    'r1000000-0000-0000-0000-000000000001',
    's1000000-0000-0000-0000-000000000001',
    '4 Bedroom Duplex',
    '4-bedroom-duplex',
    'Contemporary two-storey 4-bedroom duplex featuring a private master balcony, family lounge on upper floor, boy’s quarters (BQ), and luxury finishes.',
    'Residential', 4, 5, 2, '480 sqm', 55000000.00,
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
    '["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"]'::jsonb,
    '["Boys Quarters (BQ)", "Family Lounge", "Master Bedroom Terrace", "Smart Lighting", "Security Post", "Security Wire"]'::jsonb,
    '{"roof_type": "Hidden Roof Concrete", "foundation": "Pile / Heavy Raft", "plot_recommendation": "1 Full Plot"}'::jsonb,
    '8-12 Months'
),
(
    'r1000000-0000-0000-0000-000000000004',
    's1000000-0000-0000-0000-000000000001',
    '5 Bedroom Luxury Duplex',
    '5-bedroom-luxury-duplex',
    'Prestige architectural masterpiece featuring double-volume living room, cinema room, private swimming pool integration, and 5 lavish master suites.',
    'Residential', 5, 6, 2, '650 sqm', 85000000.00,
    'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
    '["https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80"]'::jsonb,
    '["Private Cinema", "Penthouse Terrace", "Automation Ready", "Double BQ", "Integrated Solar System"]'::jsonb,
    '{"roof_type": "Parapet Flat Slab", "foundation": "Deep Pile Foundation", "plot_recommendation": "2 Plots (1200 sqm)"}'::jsonb,
    '10-15 Months'
),
(
    'r1000000-0000-0000-0000-000000000005',
    's1000000-0000-0000-0000-000000000002',
    'Standard Swimming Pool',
    'standard-swimming-pool',
    'Reinforced concrete ground-level pool suitable for private residential compounds (8m x 4m) with mosaic tiles and dual filtration.',
    'Pools', 0, 0, 0, '32 sqm pool', 8500000.00,
    'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80',
    '["https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80"]'::jsonb,
    '["Mosaic Tile Finishing", "Hayward Filtration Pump", "RGB Underwater LED", "Non-slip Decking"]'::jsonb,
    '{"depth": "1.2m to 1.8m", "filtration": "Sand Filter System", "decking": "Stamp Concrete / Marble Tiles"}'::jsonb,
    '4-6 Weeks'
),
(
    'r1000000-0000-0000-0000-000000000006',
    's1000000-0000-0000-0000-000000000002',
    'Luxury Infinity Swimming Pool',
    'luxury-infinity-swimming-pool',
    'Custom infinity edge pool (12m x 5m) with sunken lounge deck, jacuzzi section, waterfall cascade, and heating system.',
    'Pools', 0, 0, 0, '60 sqm pool', 18500000.00,
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    '["https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"]'::jsonb,
    '["Infinity Edge Glass", "Integrated Jacuzzi", "Heating System", "Smart Water Chem Dispenser"]'::jsonb,
    '{"depth": "1.5m to 2.2m", "finishing": "Spanish Glass Mosaic", "waterfall": "Sheer Descent Cascade"}'::jsonb,
    '6-10 Weeks'
),
(
    'r1000000-0000-0000-0000-000000000007',
    's1000000-0000-0000-0000-000000000001',
    'Commercial Office Complex',
    'commercial-office-complex',
    '4-Storey open-floor commercial complex engineered for corporate offices, banks, or tech hubs with underground parking.',
    'Commercial', 0, 16, 4, '1500 sqm', 220000000.00,
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    '["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80"]'::jsonb,
    '["Elevator Shaft Ready", "Central HVAC Ducting", "Fire Suppression System", "Basement Parking"]'::jsonb,
    '{"roof_type": "Reinforced Slab Deck", "foundation": "Bored Pile Foundation", "curtain_wall": "Tinted Tempered Glass"}'::jsonb,
    '14-18 Months'
),
(
    'r1000000-0000-0000-0000-000000000008',
    's1000000-0000-0000-0000-000000000001',
    'Industrial Storage Warehouse',
    'industrial-storage-warehouse',
    'Heavy-duty industrial steel truss warehouse with 8m ceiling clearance, reinforced floor slab, loading dock, and admin office bay.',
    'Commercial', 0, 4, 1, '1200 sqm', 95000000.00,
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
    '["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80"]'::jsonb,
    '["Heavy Duty Epoxy Floor", "Motorized Roller Shutter Gates", "High-Bay LED Lights", "Security Guard House"]'::jsonb,
    '{"roof_type": "Longspan Aluminium Sheet", "foundation": "Raft Slab for Heavy Loads"}'::jsonb,
    '5-8 Months'
)
ON CONFLICT (id) DO NOTHING;

-- 4. DEMO PROJECT REQUEST
INSERT INTO public.project_requests (
    id, client_id, service_id, structure_id, project_type, location, property_address, 
    land_size, desired_bedrooms, desired_floors, budget, preferred_start_date, description, status
)
VALUES (
    'q1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000002',
    's1000000-0000-0000-0000-000000000001',
    'r1000000-0000-0000-0000-000000000001',
    'Residential Duplex Construction',
    'Lekki Phase 1, Lagos',
    'Plot 14, Admiralty Way, Lekki Phase 1',
    '650 sqm',
    4,
    2,
    60000000.00,
    '2026-10-01',
    'Requesting construction of a custom 4 Bedroom Duplex with luxury interior finishing, stone paving, and motorized entrance gate.',
    'Pending'
)
ON CONFLICT (id) DO NOTHING;
