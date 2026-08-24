-- ====================================================================
-- BUILDPRO ENGINEERING & CONSTRUCTION - SUPABASE DATABASE SCHEMA
-- ====================================================================
-- Database: PostgreSQL (Supabase)
-- Target Platform: Nigerian Construction & Architecture Management
-- Currency Standard: Nigerian Naira (NGN / ₦)
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM TYPES
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'client');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE project_request_status AS ENUM (
        'Pending', 'Under Review', 'Quotation Sent', 
        'Client Accepted', 'Project Approved', 'In Progress', 
        'Completed', 'Cancelled'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE project_status AS ENUM (
        'Pending', 'Planning', 'Approved', 'In Progress', 
        'On Hold', 'Completed', 'Cancelled'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE quotation_status AS ENUM (
        'Draft', 'Sent', 'Accepted', 'Rejected', 'Revision Requested'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM (
        'Pending', 'Verified', 'Rejected'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. TABLES SCHEMA

-- USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    password_hash VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'client' NOT NULL,
    profile_image VARCHAR(500),
    address TEXT,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- SERVICES TABLE
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    image_url VARCHAR(500),
    starting_price NUMERIC(15, 2) DEFAULT 0.00 NOT NULL, -- in NGN ₦
    price_type VARCHAR(50) DEFAULT 'Starting From',
    duration_estimate VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- STRUCTURES TABLE (Houses, Pools, Commercial, etc.)
CREATE TABLE IF NOT EXISTS public.structures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    structure_type VARCHAR(100) NOT NULL, -- e.g. Residential, Pool, Commercial
    bedrooms INT DEFAULT 0,
    bathrooms INT DEFAULT 0,
    floors INT DEFAULT 1,
    estimated_area VARCHAR(100), -- e.g. "450 sqm"
    base_price NUMERIC(15, 2) NOT NULL, -- in NGN ₦
    image_url VARCHAR(500),
    gallery JSONB DEFAULT '[]'::jsonb,
    features JSONB DEFAULT '[]'::jsonb,
    architectural_details JSONB DEFAULT '{}'::jsonb,
    estimated_duration VARCHAR(100), -- e.g. "8-12 Months"
    status VARCHAR(20) DEFAULT 'active' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- PROJECT REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.project_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
    structure_id UUID REFERENCES public.structures(id) ON DELETE SET NULL,
    project_type VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL,
    property_address TEXT NOT NULL,
    land_size VARCHAR(100),
    desired_bedrooms INT DEFAULT 0,
    desired_floors INT DEFAULT 1,
    budget NUMERIC(15, 2), -- estimated budget in NGN ₦
    preferred_start_date DATE,
    description TEXT NOT NULL,
    additional_requirements TEXT,
    attachments JSONB DEFAULT '[]'::jsonb, -- stored file URLs
    status project_request_status DEFAULT 'Pending' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES public.project_requests(id) ON DELETE SET NULL,
    client_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    structure_id UUID REFERENCES public.structures(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    status project_status DEFAULT 'Approved' NOT NULL,
    progress_percentage INT DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
    budget NUMERIC(15, 2) NOT NULL, -- Contract amount in NGN ₦
    start_date DATE,
    expected_completion_date DATE,
    actual_completion_date DATE,
    images JSONB DEFAULT '[]'::jsonb,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- PROJECT STAGE UPDATES TABLE
CREATE TABLE IF NOT EXISTS public.project_updates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
    stage_name VARCHAR(150) NOT NULL, -- e.g. Foundation, Blockwork, Roofing
    description TEXT,
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL, -- Completed, In Progress, Pending
    progress_increment INT DEFAULT 0,
    update_date TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- QUOTATIONS TABLE
CREATE TABLE IF NOT EXISTS public.quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quote_number VARCHAR(100) UNIQUE NOT NULL,
    request_id UUID REFERENCES public.project_requests(id) ON DELETE CASCADE NOT NULL,
    client_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    materials_cost NUMERIC(15, 2) DEFAULT 0.00 NOT NULL,
    labour_cost NUMERIC(15, 2) DEFAULT 0.00 NOT NULL,
    architectural_cost NUMERIC(15, 2) DEFAULT 0.00 NOT NULL,
    engineering_cost NUMERIC(15, 2) DEFAULT 0.00 NOT NULL,
    transport_cost NUMERIC(15, 2) DEFAULT 0.00 NOT NULL,
    other_cost NUMERIC(15, 2) DEFAULT 0.00 NOT NULL,
    discount NUMERIC(15, 2) DEFAULT 0.00 NOT NULL,
    vat_rate NUMERIC(5, 2) DEFAULT 7.50 NOT NULL, -- 7.5% Nigerian VAT
    total_amount NUMERIC(15, 2) NOT NULL, -- Total in NGN ₦
    valid_until DATE NOT NULL,
    terms_conditions TEXT,
    status quotation_status DEFAULT 'Sent' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id_code VARCHAR(100) UNIQUE NOT NULL,
    client_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
    quotation_id UUID REFERENCES public.quotations(id) ON DELETE SET NULL,
    amount NUMERIC(15, 2) NOT NULL, -- Payment in NGN ₦
    payment_method VARCHAR(100) DEFAULT 'Bank Transfer' NOT NULL,
    reference VARCHAR(255) NOT NULL,
    status payment_status DEFAULT 'Pending' NOT NULL,
    notes TEXT,
    payment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- CONVERSATIONS & MESSAGES TABLES
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    subject VARCHAR(255) NOT NULL,
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
    sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    receiver_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    message TEXT NOT NULL,
    attachment_url VARCHAR(500),
    read_status BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    link VARCHAR(255),
    read_status BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- CONTACT MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'New' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 4. TRIGGERS FOR UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_structures_updated_at BEFORE UPDATE ON public.structures FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_project_requests_updated_at BEFORE UPDATE ON public.project_requests FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_quotations_updated_at BEFORE UPDATE ON public.quotations FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 5. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Services & Structures: Public Read access, Admin Full access
CREATE POLICY "Public services read" ON public.services FOR SELECT USING (true);
CREATE POLICY "Admin services write" ON public.services FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Public structures read" ON public.structures FOR SELECT USING (true);
CREATE POLICY "Admin structures write" ON public.structures FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Project Requests: Client can view & create their own; Admin full access
CREATE POLICY "Client requests access" ON public.project_requests FOR ALL USING (
    client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Projects: Client can view their own; Admin full access
CREATE POLICY "Client projects access" ON public.projects FOR ALL USING (
    client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Quotations & Payments: Client can view their own; Admin full access
CREATE POLICY "Client quotations access" ON public.quotations FOR ALL USING (
    client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Client payments access" ON public.payments FOR ALL USING (
    client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Messages & Notifications: User read/write own records; Admin access
CREATE POLICY "Messages access" ON public.messages FOR ALL USING (
    sender_id = auth.uid() OR receiver_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Notifications access" ON public.notifications FOR ALL USING (
    user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
