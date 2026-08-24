const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || 'placeholder_anon_key';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder_service_key';

// Initialize Supabase Clients safely
const supabase = createClient(supabaseUrl, supabaseAnonKey);
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// In-Memory Database Store (Fallback for instant local execution without live Supabase credentials)
const mockDataStore = {
  users: [
    {
      id: 'a1000000-0000-0000-0000-000000000001',
      full_name: 'BuildPro Admin',
      email: 'admin@buildpro.ng',
      phone: '+234 801 234 5678',
      password_hash: '$2a$10$r6.d9jOgKxqsiWabfjj4K.hAfLrUPoO.ab9JC7cXbe9poE9s5VGky', // Admin123!
      role: 'admin',
      address: 'Plot 10, Victoria Island, Lagos, Nigeria',
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: 'c1000000-0000-0000-0000-000000000002',
      full_name: 'Chief Emeka Okafor',
      email: 'emeka@example.ng',
      phone: '+234 802 987 6543',
      password_hash: '$2a$10$FyqVR70ddRI3JASpgZDqSOUZc8/XStO4q8ztlGCN4T9vlOgqaVKUy', // Client123!
      role: 'client',
      address: 'Banana Island, Ikoyi, Lagos, Nigeria',
      is_active: true,
      created_at: new Date().toISOString()
    }
  ],
  services: [
    {
      id: 's1000000-0000-0000-0000-000000000001',
      name: 'House Construction',
      slug: 'house-construction',
      category: 'Building',
      description: 'Turnkey residential house construction from foundation to premium finishing, tailored for Nigerian climates.',
      image_url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
      starting_price: 25000000,
      price_type: 'Starting From',
      duration_estimate: '6-12 Months',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 's1000000-0000-0000-0000-000000000002',
      name: 'Swimming Pool Construction',
      slug: 'swimming-pool-construction',
      category: 'Pools',
      description: 'Engineering custom underground and infinity swimming pools equipped with advanced water filtration.',
      image_url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80',
      starting_price: 8500000,
      price_type: 'Starting From',
      duration_estimate: '1-3 Months',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 's1000000-0000-0000-0000-000000000003',
      name: 'Architectural Design',
      slug: 'architectural-design',
      category: 'Design',
      description: '2D floor plans, 3D architectural renders, site planning, and complete approval-ready drawings.',
      image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      starting_price: 1500000,
      price_type: 'Starting From',
      duration_estimate: '2-4 Weeks',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 's1000000-0000-0000-0000-000000000004',
      name: 'Structural Engineering',
      slug: 'structural-engineering',
      category: 'Engineering',
      description: 'Foundation integrity analysis, soil testing, reinforced concrete structural design, and load calculations.',
      image_url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80',
      starting_price: 2000000,
      price_type: 'Starting From',
      duration_estimate: '2-6 Weeks',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 's1000000-0000-0000-0000-000000000005',
      name: 'Building Renovations',
      slug: 'building-renovations',
      category: 'Renovation',
      description: 'Complete exterior redesign, structural remodeling, spatial expansion, and modern facelift.',
      image_url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
      starting_price: 5000000,
      price_type: 'Starting From',
      duration_estimate: '1-4 Months',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 's1000000-0000-0000-0000-000000000006',
      name: 'Roofing',
      slug: 'roofing',
      category: 'Roofing',
      description: 'Installation of stone-coated roofing tiles, Gerard roofs, aluminium step-tiles, and wooden trusses.',
      image_url: 'https://images.unsplash.com/photo-1628744876497-eb30460be9f6?auto=format&fit=crop&w=800&q=80',
      starting_price: 3500000,
      price_type: 'Starting From',
      duration_estimate: '1-3 Weeks',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 's1000000-0000-0000-0000-000000000007',
      name: 'Plumbing Installation',
      slug: 'plumbing-installation',
      category: 'MEP',
      description: 'Industrial and residential plumbing, water treatment plant setup, sewage management, and luxury sanitary fittings.',
      image_url: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80',
      starting_price: 1800000,
      price_type: 'Starting From',
      duration_estimate: '1-3 Weeks',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 's1000000-0000-0000-0000-000000000008',
      name: 'Electrical Installation',
      slug: 'electrical-installation',
      category: 'MEP',
      description: 'Complete conduit wiring, smart home automation, high-capacity inverter & solar power engineering.',
      image_url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
      starting_price: 2500000,
      price_type: 'Starting From',
      duration_estimate: '1-3 Weeks',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 's1000000-0000-0000-0000-000000000009',
      name: 'Landscaping',
      slug: 'landscaping',
      category: 'Outdoors',
      description: 'Interlocking stone paving, green lawn turfing, automated perimeter gate installation, and outdoor lighting.',
      image_url: 'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=800&q=80',
      starting_price: 2200000,
      price_type: 'Starting From',
      duration_estimate: '2-4 Weeks',
      status: 'active',
      created_at: new Date().toISOString()
    }
  ],
  structures: [
    {
      id: 'r1000000-0000-0000-0000-000000000001',
      service_id: 's1000000-0000-0000-0000-000000000001',
      name: '2 Bedroom Bungalow',
      slug: '2-bedroom-bungalow',
      description: 'Compact modern two-bedroom residential bungalow suitable for small families or rental investments.',
      structure_type: 'Residential',
      bedrooms: 2,
      bathrooms: 3,
      floors: 1,
      estimated_area: '220 sqm',
      base_price: 25000000,
      image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      gallery: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80'],
      features: ['Ensuite Bedrooms', 'Spacious Kitchen', 'Dining Area', 'Pop Ceiling', 'Borehole'],
      architectural_details: { roof_type: 'Gerard Stone Coated', foundation: 'Raft Foundation' },
      estimated_duration: '6-8 Months',
      status: 'active'
    },
    {
      id: 'r1000000-0000-0000-0000-000000000002',
      service_id: 's1000000-0000-0000-0000-000000000001',
      name: '3 Bedroom Bungalow',
      slug: '3-bedroom-bungalow',
      description: 'Elegant 3-bedroom detached bungalow with anteroom, spacious family lounge, ensuite bedrooms, store, and laundry.',
      structure_type: 'Residential',
      bedrooms: 3,
      bathrooms: 4,
      floors: 1,
      estimated_area: '320 sqm',
      base_price: 35000000,
      image_url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
      gallery: ['https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80'],
      features: ['Anteroom', 'Visitor Restroom', 'Walk-in Closet', 'Veranda', 'Parking Space'],
      architectural_details: { roof_type: 'Aluminium Step-Tile', foundation: 'Strip Foundation' },
      estimated_duration: '7-9 Months',
      status: 'active'
    },
    {
      id: 'r1000000-0000-0000-0000-000000000003',
      service_id: 's1000000-0000-0000-0000-000000000001',
      name: '4 Bedroom Duplex',
      slug: '4-bedroom-duplex',
      description: 'Contemporary two-storey 4-bedroom duplex featuring a private master balcony, family lounge, and boy’s quarters (BQ).',
      structure_type: 'Residential',
      bedrooms: 4,
      bathrooms: 5,
      floors: 2,
      estimated_area: '480 sqm',
      base_price: 55000000,
      image_url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
      gallery: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'],
      features: ['Boys Quarters (BQ)', 'Family Lounge', 'Master Terrace', 'Smart Lighting'],
      architectural_details: { roof_type: 'Hidden Roof Concrete', foundation: 'Pile Foundation' },
      estimated_duration: '8-12 Months',
      status: 'active'
    },
    {
      id: 'r1000000-0000-0000-0000-000000000004',
      service_id: 's1000000-0000-0000-0000-000000000001',
      name: '5 Bedroom Luxury Duplex',
      slug: '5-bedroom-luxury-duplex',
      description: 'Prestige architectural masterpiece featuring double-volume living room, cinema room, and private pool.',
      structure_type: 'Residential',
      bedrooms: 5,
      bathrooms: 6,
      floors: 2,
      estimated_area: '650 sqm',
      base_price: 85000000,
      image_url: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
      gallery: ['https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80'],
      features: ['Private Cinema', 'Penthouse Terrace', 'Double BQ', 'Solar Inverter'],
      architectural_details: { roof_type: 'Flat Slab Parapet', foundation: 'Deep Pile Foundation' },
      estimated_duration: '10-15 Months',
      status: 'active'
    },
    {
      id: 'r1000000-0000-0000-0000-000000000005',
      service_id: 's1000000-0000-0000-0000-000000000002',
      name: 'Standard Swimming Pool',
      slug: 'standard-swimming-pool',
      description: 'Reinforced concrete ground-level pool suitable for private residential compounds with mosaic tiles.',
      structure_type: 'Pools',
      bedrooms: 0,
      bathrooms: 0,
      floors: 0,
      estimated_area: '32 sqm',
      base_price: 8500000,
      image_url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80',
      gallery: ['https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80'],
      features: ['Mosaic Tile Finishing', 'Hayward Filtration Pump', 'RGB Underwater LED'],
      architectural_details: { depth: '1.2m to 1.8m', filtration: 'Sand Filter' },
      estimated_duration: '4-6 Weeks',
      status: 'active'
    },
    {
      id: 'r1000000-0000-0000-0000-000000000006',
      service_id: 's1000000-0000-0000-0000-000000000002',
      name: 'Luxury Infinity Swimming Pool',
      slug: 'luxury-infinity-swimming-pool',
      description: 'Custom infinity edge pool with sunken lounge deck, jacuzzi section, and waterfall cascade.',
      structure_type: 'Pools',
      bedrooms: 0,
      bathrooms: 0,
      floors: 0,
      estimated_area: '60 sqm',
      base_price: 18500000,
      image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      gallery: ['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'],
      features: ['Infinity Edge Glass', 'Integrated Jacuzzi', 'Heating System'],
      architectural_details: { depth: '1.5m to 2.2m', finishing: 'Spanish Mosaic' },
      estimated_duration: '6-10 Weeks',
      status: 'active'
    },
    {
      id: 'r1000000-0000-0000-0000-000000000007',
      service_id: 's1000000-0000-0000-0000-000000000001',
      name: 'Commercial Office Complex',
      slug: 'commercial-office-complex',
      description: '4-Storey open-floor commercial complex engineered for corporate offices or tech hubs.',
      structure_type: 'Commercial',
      bedrooms: 0,
      bathrooms: 16,
      floors: 4,
      estimated_area: '1500 sqm',
      base_price: 220000000,
      image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
      gallery: ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80'],
      features: ['Elevator Shaft Ready', 'Central HVAC Ducting', 'Fire Suppression', 'Basement Parking'],
      architectural_details: { foundation: 'Bored Pile Foundation', curtain_wall: 'Tinted Tempered Glass' },
      estimated_duration: '14-18 Months',
      status: 'active'
    }
  ],
  project_requests: [
    {
      id: 'q1000000-0000-0000-0000-000000000001',
      client_id: 'c1000000-0000-0000-0000-000000000002',
      client_name: 'Chief Emeka Okafor',
      service_id: 's1000000-0000-0000-0000-000000000001',
      structure_id: 'r1000000-0000-0000-0000-000000000003',
      project_type: 'Residential Duplex Construction',
      location: 'Lekki Phase 1, Lagos',
      property_address: 'Plot 14, Admiralty Way, Lekki Phase 1',
      land_size: '650 sqm',
      desired_bedrooms: 4,
      desired_floors: 2,
      budget: 60000000,
      preferred_start_date: '2026-10-01',
      description: 'Requesting construction of a custom 4 Bedroom Duplex with luxury interior finishing.',
      status: 'Pending',
      created_at: new Date().toISOString()
    }
  ],
  projects: [
    {
      id: 'p1000000-0000-0000-0000-000000000001',
      request_id: 'q1000000-0000-0000-0000-000000000001',
      client_id: 'c1000000-0000-0000-0000-000000000002',
      client_name: 'Chief Emeka Okafor',
      title: 'Luxury 4-Bedroom Duplex Project',
      location: 'Lekki Phase 1, Lagos',
      status: 'In Progress',
      progress_percentage: 45,
      budget: 58500000,
      start_date: '2026-06-01',
      expected_completion_date: '2027-04-01',
      description: 'Construction of luxury 4-bedroom duplex with stone paving and swimming pool.',
      updates: [
        { stage_name: 'Foundation & Excavation', status: 'Completed', progress_increment: 15, update_date: '2026-06-20' },
        { stage_name: 'Ground & First Floor Blockwork', status: 'Completed', progress_increment: 15, update_date: '2026-07-25' },
        { stage_name: 'Roofing Trusses & Stone Tiles', status: 'In Progress', progress_increment: 15, update_date: '2026-08-15' },
        { stage_name: 'Electrical & Plumbing Conduit Wiring', status: 'Pending', progress_increment: 20, update_date: '2026-09-30' },
        { stage_name: 'Interior Plastering & POP Ceiling', status: 'Pending', progress_increment: 20, update_date: '2026-11-30' },
        { stage_name: 'Tile Installation & Exterior Painting', status: 'Pending', progress_increment: 15, update_date: '2027-02-28' }
      ],
      created_at: new Date().toISOString()
    }
  ],
  quotations: [
    {
      id: 'qt1000000-0000-0000-0000-00000000001',
      quote_number: 'BP-QUO-2026-001',
      request_id: 'q1000000-0000-0000-0000-000000000001',
      client_id: 'c1000000-0000-0000-0000-000000000002',
      client_name: 'Chief Emeka Okafor',
      description: 'Comprehensive Architectural & Structural Construction Quotation for 4 Bedroom Duplex in Lekki',
      materials_cost: 32000000,
      labour_cost: 12000000,
      architectural_cost: 2500000,
      engineering_cost: 3000000,
      transport_cost: 1500000,
      other_cost: 1000000,
      discount: 1000000,
      vat_rate: 7.5,
      total_amount: 54825000,
      valid_until: '2026-10-31',
      terms_conditions: '30% Mobilization Deposit on Contract Signing. Stage payments according to progress milestones.',
      status: 'Sent',
      created_at: new Date().toISOString()
    }
  ],
  payments: [
    {
      id: 'pay100000-0000-0000-0000-00000000001',
      payment_id_code: 'PAY-NGN-884920',
      client_id: 'c1000000-0000-0000-0000-000000000002',
      client_name: 'Chief Emeka Okafor',
      project_id: 'p1000000-0000-0000-0000-000000000001',
      project_title: 'Luxury 4-Bedroom Duplex Project',
      amount: 17550000,
      payment_method: 'Direct Bank Transfer (GTBank)',
      reference: 'GTB-TRSF-992019482',
      status: 'Verified',
      notes: 'Initial 30% Mobilization Deposit Payment verified by Finance Admin.',
      payment_date: new Date().toISOString()
    }
  ],
  messages: [
    {
      id: 'm1000000-0000-0000-0000-000000000001',
      conversation_id: 'conv-1000001',
      sender_id: 'a1000000-0000-0000-0000-000000000001',
      sender_name: 'BuildPro Admin',
      receiver_id: 'c1000000-0000-0000-0000-000000000002',
      message: 'Hello Chief Okafor, our site engineer has verified your soil sample report for the Lekki project.',
      read_status: true,
      created_at: new Date().toISOString()
    }
  ],
  notifications: [
    {
      id: 'n1000000-0000-0000-0000-000000000001',
      user_id: 'c1000000-0000-0000-0000-000000000002',
      title: 'Project Progress Update',
      message: 'Roofing Trusses & Stone Tiles stage is currently 45% complete.',
      link: '/client/projects.html',
      read_status: false,
      created_at: new Date().toISOString()
    }
  ],
  contact_messages: []
};

module.exports = {
  supabase,
  supabaseAdmin,
  mockDataStore
};
