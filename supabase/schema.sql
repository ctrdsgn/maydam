-- =====================================================
-- Mundam Community Portal & Marketplace - Database Schema
-- =====================================================
-- Supabase PostgreSQL with Row Level Security (RLS)
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. ENUMS
-- =====================================================

-- User roles for access control
CREATE TYPE user_role AS ENUM ('resident', 'rt_admin', 'super_admin');

-- Report status for ticketing system
CREATE TYPE report_status AS ENUM ('pending', 'in_progress', 'resolved', 'rejected');

-- Visibility levels for content
CREATE TYPE visibility_level AS ENUM ('public', 'rt_only', 'private');

-- =====================================================
-- 2. TABLES
-- =====================================================

-- -----------------------------------------------------
-- 2.1 Users Table (extends Supabase Auth)
-- -----------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    nik VARCHAR(16) UNIQUE, -- National ID (KTP number)
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role user_role NOT NULL DEFAULT 'resident',
    rt_code VARCHAR(20), -- e.g., 'MUNDAM-01', 'MUNDAM-02'
    rw_code VARCHAR(20), -- Optional RW code
    address TEXT,
    avatar_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast RT-based queries
CREATE INDEX idx_users_rt_code ON users(rt_code);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_auth_id ON users(auth_id);

-- -----------------------------------------------------
-- 2.2 Announcements Table
-- -----------------------------------------------------
CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    target_rt VARCHAR(20), -- NULL means Kelurahan-wide (all RTs)
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    visibility visibility_level DEFAULT 'public',
    image_url TEXT,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for filtering announcements
CREATE INDEX idx_announcements_target_rt ON announcements(target_rt);
CREATE INDEX idx_announcements_published_at ON announcements(published_at DESC);
CREATE INDEX idx_announcements_visibility ON announcements(visibility);

-- -----------------------------------------------------
-- 2.3 Products Table (Marketplace)
-- -----------------------------------------------------
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'IDR',
    category VARCHAR(100),
    images TEXT[], -- Array of image URLs
    condition VARCHAR(20) DEFAULT 'new' CHECK (condition IN ('new', 'like_new', 'good', 'fair')),
    delivery_method VARCHAR(50) DEFAULT 'cod' CHECK (delivery_method IN ('cod', 'meetup', 'delivery', 'mixed')),
    whatsapp_number VARCHAR(20) NOT NULL,
    is_highlighted BOOLEAN DEFAULT FALSE, -- For "Bump" feature
    highlighted_until TIMESTAMP WITH TIME ZONE,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'sold', 'inactive')),
    views_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for marketplace queries
CREATE INDEX idx_products_seller_id ON products(seller_id);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_highlighted ON products(is_highlighted, highlighted_until);
CREATE INDEX idx_products_created_at ON products(created_at DESC);

-- -----------------------------------------------------
-- 2.4 Reports Table (Lapor RT - Private Ticketing)
-- -----------------------------------------------------
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL, -- e.g., 'infrastructure', 'security', 'health'
    status report_status DEFAULT 'pending',
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    images TEXT[], -- Evidence photos
    reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_rt VARCHAR(20) NOT NULL, -- RT code this report belongs to
    admin_response TEXT, -- RT Admin's response
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for report queries
CREATE INDEX idx_reports_reporter_id ON reports(reporter_id);
CREATE INDEX idx_reports_assigned_rt ON reports(assigned_rt);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_created_at ON reports(created_at DESC);

-- -----------------------------------------------------
-- 2.5 Report Timeline (Audit Trail for Reports)
-- -----------------------------------------------------
CREATE TABLE report_timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- e.g., 'created', 'status_changed', 'response_added'
    message TEXT,
    old_value TEXT, -- Previous value (for status changes)
    new_value TEXT, -- New value
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_report_timeline_report_id ON report_timeline(report_id);
CREATE INDEX idx_report_timeline_created_at ON report_timeline(created_at);

-- -----------------------------------------------------
-- 2.6 Ads Banners Table (Monetization)
-- -----------------------------------------------------
CREATE TABLE ads_banners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    image_url TEXT NOT NULL,
    target_url TEXT, -- Landing page URL
    position VARCHAR(50) NOT NULL CHECK (position IN ('header', 'in_feed', 'sidebar', 'footer')),
    target_rt VARCHAR(20), -- NULL means shown to all RTs
    advertiser_name VARCHAR(255) NOT NULL,
    advertiser_contact VARCHAR(20),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    clicks_count INTEGER DEFAULT 0,
    impressions_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for active ads queries
CREATE INDEX idx_ads_banners_position ON ads_banners(position);
CREATE INDEX idx_ads_banners_active ON ads_banners(is_active, start_date, end_date);
CREATE INDEX idx_ads_banners_target_rt ON ads_banners(target_rt);

-- -----------------------------------------------------
-- 2.7 Product Highlights (For "Bump" Feature Tracking)
-- -----------------------------------------------------
CREATE TABLE product_highlights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    duration_days INTEGER NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'refunded')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_product_highlights_product_id ON product_highlights(product_id);
CREATE INDEX idx_product_highlights_expires_at ON product_highlights(expires_at);

-- =====================================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE ads_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_highlights ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------
-- 3.1 Users Table RLS Policies
-- -----------------------------------------------------

-- Policy: Users can read their own data
CREATE POLICY users_select_own ON users
    FOR SELECT
    USING (
        auth.uid() = auth_id
        OR EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role IN ('rt_admin', 'super_admin')
        )
    );

-- Policy: Users can update their own data (except role)
CREATE POLICY users_update_own ON users
    FOR UPDATE
    USING (auth.uid() = auth_id)
    WITH CHECK (
        auth.uid() = auth_id 
        AND role = (SELECT role FROM users WHERE auth_id = auth.uid())
    );

-- Policy: Super admins can read all users
CREATE POLICY users_select_all_super_admin ON users
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'super_admin'
        )
    );

-- Policy: RT admins can read users in their RT
CREATE POLICY users_select_by_rt_admin ON users
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'rt_admin'
            AND u.rt_code = users.rt_code
        )
    );

-- -----------------------------------------------------
-- 3.2 Announcements Table RLS Policies
-- -----------------------------------------------------

-- Policy: Anyone can read public announcements
CREATE POLICY announcements_select_public ON announcements
    FOR SELECT
    USING (visibility = 'public');

-- Policy: Residents can read announcements for their RT
CREATE POLICY announcements_select_rt_specific ON announcements
    FOR SELECT
    USING (
        visibility IN ('public', 'rt_only')
        AND (
            target_rt IS NULL -- Kelurahan-wide
            OR target_rt = (SELECT rt_code FROM users WHERE auth_id = auth.uid())
        )
    );

-- Policy: RT admins can create announcements for their RT
CREATE POLICY announcements_insert_rt_admin ON announcements
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role IN ('rt_admin', 'super_admin')
            AND (target_rt IS NULL OR target_rt = u.rt_code)
        )
    );

-- Policy: RT admins can update/delete their own announcements
CREATE POLICY announcements_update_own ON announcements
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role IN ('rt_admin', 'super_admin')
            AND u.id = announcements.author_id
        )
    );

CREATE POLICY announcements_delete_own ON announcements
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role IN ('rt_admin', 'super_admin')
            AND u.id = announcements.author_id
        )
    );

-- Policy: Super admins can manage all announcements
CREATE POLICY announcements_manage_super_admin ON announcements
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'super_admin'
        )
    );

-- -----------------------------------------------------
-- 3.3 Products Table RLS Policies
-- -----------------------------------------------------

-- Policy: Anyone can read active products
CREATE POLICY products_select_active ON products
    FOR SELECT
    USING (status = 'active');

-- Policy: Authenticated users can insert products
CREATE POLICY products_insert_authenticated ON products
    FOR INSERT
    WITH CHECK (
        auth.uid() IN (SELECT auth_id FROM users)
        AND seller_id = (SELECT id FROM users WHERE auth_id = auth.uid())
    );

-- Policy: Sellers can update/delete their own products
CREATE POLICY products_update_own ON products
    FOR UPDATE
    USING (
        seller_id = (SELECT id FROM users WHERE auth_id = auth.uid())
    );

CREATE POLICY products_delete_own ON products
    FOR DELETE
    USING (
        seller_id = (SELECT id FROM users WHERE auth_id = auth.uid())
    );

-- Policy: Super admins can delete any product (moderation)
CREATE POLICY products_delete_super_admin ON products
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'super_admin'
        )
    );

-- -----------------------------------------------------
-- 3.4 Reports Table RLS Policies (PRIVATE VISIBILITY)
-- -----------------------------------------------------
-- This is the core privacy implementation for the ticketing system

-- Policy: Residents can read their own reports
CREATE POLICY reports_select_own ON reports
    FOR SELECT
    USING (
        reporter_id = (SELECT id FROM users WHERE auth_id = auth.uid())
    );

-- Policy: Residents can create reports for their RT
CREATE POLICY reports_insert_resident ON reports
    FOR INSERT
    WITH CHECK (
        reporter_id = (SELECT id FROM users WHERE auth_id = auth.uid())
        AND assigned_rt = (SELECT rt_code FROM users WHERE auth_id = auth.uid())
    );

-- Policy: RT admins can read reports assigned to their RT
CREATE POLICY reports_select_rt_admin ON reports
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'rt_admin'
            AND u.rt_code = reports.assigned_rt
        )
    );

-- Policy: RT admins can update reports assigned to their RT
CREATE POLICY reports_update_rt_admin ON reports
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'rt_admin'
            AND u.rt_code = reports.assigned_rt
        )
    );

-- Policy: Super admins can read all reports
CREATE POLICY reports_select_super_admin ON reports
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'super_admin'
        )
    );

-- -----------------------------------------------------
-- 3.5 Report Timeline Table RLS Policies
-- -----------------------------------------------------

-- Policy: Users can read timeline for reports they have access to
CREATE POLICY report_timeline_select ON report_timeline
    FOR SELECT
    USING (
        -- Reporter can see timeline for their reports
        EXISTS (
            SELECT 1 FROM reports r
            JOIN users u ON u.id = r.reporter_id
            WHERE r.id = report_timeline.report_id
            AND u.auth_id = auth.uid()
        )
        -- OR RT admin can see timeline for their RT's reports
        OR EXISTS (
            SELECT 1 FROM reports r
            JOIN users u ON u.id = (SELECT id FROM users WHERE auth_id = auth.uid())
            WHERE r.id = report_timeline.report_id
            AND u.role = 'rt_admin'
            AND u.rt_code = r.assigned_rt
        )
        -- OR Super admin
        OR EXISTS (
            SELECT 1 FROM users u
            WHERE u.auth_id = auth.uid()
            AND u.role = 'super_admin'
        )
    );

-- Policy: System can insert timeline entries (via triggers or backend)
CREATE POLICY report_timeline_insert ON report_timeline
    FOR INSERT
    WITH CHECK (
        user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
    );

-- -----------------------------------------------------
-- 3.6 Ads Banners Table RLS Policies
-- -----------------------------------------------------

-- Policy: Anyone can read active ads
CREATE POLICY ads_banners_select_active ON ads_banners
    FOR SELECT
    USING (is_active = TRUE AND start_date <= CURRENT_DATE AND end_date >= CURRENT_DATE);

-- Policy: Only super admins can manage ads
CREATE POLICY ads_banners_manage_super_admin ON ads_banners
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'super_admin'
        )
    );

-- -----------------------------------------------------
-- 3.7 Product Highlights Table RLS Policies
-- -----------------------------------------------------

-- Policy: Users can read their own highlights
CREATE POLICY product_highlights_select_own ON product_highlights
    FOR SELECT
    USING (
        user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
        OR EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'super_admin'
        )
    );

-- Policy: Only super admins can insert/update highlights
CREATE POLICY product_highlights_manage_super_admin ON product_highlights
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'super_admin'
        )
    );

-- =====================================================
-- 4. TRIGGERS & FUNCTIONS
-- =====================================================

-- -----------------------------------------------------
-- 4.1 Auto-update updated_at timestamp
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_announcements_updated_at
    BEFORE UPDATE ON announcements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at
    BEFORE UPDATE ON reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ads_banners_updated_at
    BEFORE UPDATE ON ads_banners
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -----------------------------------------------------
-- 4.2 Auto-create timeline entry when report status changes
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION create_report_timeline_entry()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO report_timeline (report_id, user_id, action, message, old_value, new_value)
        VALUES (
            NEW.id,
            (SELECT id FROM users WHERE auth_id = auth.uid()),
            'status_changed',
            'Report status updated',
            OLD.status::TEXT,
            NEW.status::TEXT
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reports_status_change_timeline
    AFTER UPDATE ON reports
    FOR EACH ROW EXECUTE FUNCTION create_report_timeline_entry();

-- -----------------------------------------------------
-- 4.3 Auto-create timeline entry when report is created
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION create_report_created_timeline()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO report_timeline (report_id, user_id, action, message)
    VALUES (
        NEW.id,
        NEW.reporter_id,
        'created',
        'Report submitted'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reports_created_timeline
    AFTER INSERT ON reports
    FOR EACH ROW EXECUTE FUNCTION create_report_created_timeline();

-- -----------------------------------------------------
-- 4.4 Auto-update product highlighted status
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION update_product_highlight_status()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.expires_at < NOW() THEN
        UPDATE products SET is_highlighted = FALSE, highlighted_until = NULL WHERE id = NEW.product_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -----------------------------------------------------
-- 4.5 Sync user from Supabase Auth (called via RPC or trigger)
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION sync_user_from_auth()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO users (auth_id, email, full_name)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email))
    ON CONFLICT (auth_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create user record when auth user is created
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION sync_user_from_auth();

-- =====================================================
-- 5. HELPER FUNCTIONS (RPC)
-- =====================================================

-- -----------------------------------------------------
-- Get current user's RT code
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION get_current_user_rt()
RETURNS VARCHAR AS $$
DECLARE
    rt_code VARCHAR;
BEGIN
    SELECT rt_code INTO rt_code FROM users WHERE auth_id = auth.uid();
    RETURN rt_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- -----------------------------------------------------
-- Get current user's role
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION get_current_user_role()
RETURNS user_role AS $$
DECLARE
    user_role_val user_role;
BEGIN
    SELECT role INTO user_role_val FROM users WHERE auth_id = auth.uid();
    RETURN user_role_val;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- -----------------------------------------------------
-- Check if current user is verified
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION is_user_verified()
RETURNS BOOLEAN AS $$
DECLARE
    verified BOOLEAN;
BEGIN
    SELECT is_verified INTO verified FROM users WHERE auth_id = auth.uid();
    RETURN verified;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 6. SEED DATA (Optional - for development)
-- =====================================================

-- Uncomment and modify for initial development data
-- INSERT INTO users (auth_id, full_name, email, role, rt_code, is_verified) VALUES
--     ('00000000-0000-0000-0000-000000000001', 'Super Admin', 'admin@mundam.id', 'super_admin', NULL, TRUE),
--     ('00000000-0000-0000-0000-000000000002', 'RT 01 Admin', 'rt01@mundam.id', 'rt_admin', 'MUNDAM-01', TRUE),
--     ('00000000-0000-0000-0000-000000000003', 'RT 02 Admin', 'rt02@mundam.id', 'rt_admin', 'MUNDAM-02', TRUE);
