# Database Schema & RLS Guide

## Overview

This document explains the database schema and Row Level Security (RLS) policies for the Mundam Community Portal & Marketplace.

---

## Database Schema

### 1. **users** Table
Extends Supabase Auth with community-specific fields.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `auth_id` | UUID | Links to `auth.users` (Supabase Auth) |
| `nik` | VARCHAR(16) | National ID (KTP) - unique |
| `full_name` | VARCHAR(255) | User's full name |
| `email` | VARCHAR(255) | Email address |
| `phone` | VARCHAR(20) | Phone number |
| `role` | ENUM | `resident`, `rt_admin`, `super_admin` |
| `rt_code` | VARCHAR(20) | RT code (e.g., `MUNDAM-01`) |
| `rw_code` | VARCHAR(20) | Optional RW code |
| `address` | TEXT | Full address |
| `avatar_url` | TEXT | Profile picture URL |
| `is_verified` | BOOLEAN | Verified resident status |

### 2. **announcements** Table
Community announcements with RT targeting.

| Column | Type | Description |
|--------|------|-------------|
| `target_rt` | VARCHAR(20) | `NULL` = Kelurahan-wide, otherwise specific RT |
| `priority` | ENUM | `low`, `normal`, `high`, `urgent` |
| `visibility` | ENUM | `public`, `rt_only`, `private` |
| `author_id` | UUID | RT Admin who created it |
| `expires_at` | TIMESTAMP | Optional expiration date |

### 3. **products** Table
Marketplace items with WhatsApp integration.

| Column | Type | Description |
|--------|------|-------------|
| `whatsapp_number` | VARCHAR(20) | Direct contact for buyers |
| `delivery_method` | ENUM | `cod`, `meetup`, `delivery`, `mixed` |
| `is_highlighted` | BOOLEAN | Paid "Bump" feature flag |
| `highlighted_until` | TIMESTAMP | When highlight expires |
| `views_count` | INTEGER | View counter |

### 4. **reports** Table ⚠️
**Private ticketing system** - see RLS section below for privacy implementation.

| Column | Type | Description |
|--------|------|-------------|
| `reporter_id` | UUID | Resident who submitted the report |
| `assigned_rt` | VARCHAR(20) | RT code this report belongs to |
| `status` | ENUM | `pending`, `in_progress`, `resolved`, `rejected` |
| `admin_response` | TEXT | RT Admin's response (private) |
| `resolved_at` | TIMESTAMP | When report was resolved |

### 5. **report_timeline** Table
Audit trail for report activity.

| Column | Type | Description |
|--------|------|-------------|
| `report_id` | UUID | Reference to report |
| `user_id` | UUID | User who performed the action |
| `action` | VARCHAR(50) | `created`, `status_changed`, `response_added` |
| `old_value` | TEXT | Previous value (for status changes) |
| `new_value` | TEXT | New value |

### 6. **ads_banners** Table
Monetization feature for ad placements.

| Column | Type | Description |
|--------|------|-------------|
| `position` | ENUM | `header`, `in_feed`, `sidebar`, `footer` |
| `target_rt` | VARCHAR(20) | `NULL` = all RTs, otherwise specific RT |
| `start_date` | DATE | Campaign start |
| `end_date` | DATE | Campaign end |
| `clicks_count` | INTEGER | Click tracking |
| `impressions_count` | INTEGER | View tracking |

---

## 🔒 Row Level Security (RLS) Policies

### What is RLS?

RLS ensures that database queries automatically filter rows based on the user's identity and role. **Even if a malicious user tries to query data they shouldn't access, the database itself prevents it.**

---

## 🔐 Private Visibility for Reports (Lapor RT)

### The Privacy Requirement

Reports must be **strictly private** and only visible to:
1. ✅ The **resident** who submitted the report
2. ✅ The **RT Admin** of the RT the report is assigned to
3. ✅ The **Super Admin** (for oversight)

### How It Works

The privacy is enforced at the **database level** through multiple RLS policies:

```sql
-- 1. Residents can ONLY see their own reports
CREATE POLICY reports_select_own ON reports
    FOR SELECT
    USING (
        reporter_id = (SELECT id FROM users WHERE auth_id = auth.uid())
    );

-- 2. RT Admins can ONLY see reports for their RT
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

-- 3. Super Admins can see ALL reports
CREATE POLICY reports_select_super_admin ON reports
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.auth_id = auth.uid() 
            AND u.role = 'super_admin'
        )
    );
```

### Visual Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    REPORT SUBMITTED                         │
│  Reporter: Resident A (RT 01)                               │
│  Assigned RT: MUNDAM-01                                     │
└─────────────────────────────────────────────────────────────┘
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
   ┌──────────┐      ┌──────────┐      ┌──────────┐
   │Resident A│      │RT 01 Admin│      │RT 02 Admin│
   │(Reporter)│      │(Assigned) │      │(Other RT) │
   └──────────┘      └──────────┘      └──────────┘
        │                  │                  │
        ✅ CAN VIEW        ✅ CAN VIEW        ❌ BLOCKED
                          ✅ CAN UPDATE      ❌ CANNOT UPDATE
```

### Additional Privacy Layers

1. **Report Timeline** - Also protected with RLS:
   - Only users with access to the report can view its timeline
   - Prevents leaking information through audit trails

2. **Admin Response Field** - The `admin_response` column:
   - Only writable by RT Admin via `reports_update_rt_admin` policy
   - Not exposed to other RTs or unauthorized users

3. **No Workarounds** - RLS applies to:
   - Direct SQL queries
   - Supabase client SDK calls
   - API requests
   - **Even if the frontend has a bug, the database won't leak data**

---

## RLS Policy Summary by Table

| Table | Who Can READ | Who Can INSERT | Who Can UPDATE | Who Can DELETE |
|-------|--------------|----------------|----------------|----------------|
| **users** | Own data, RT Admin (same RT), Super Admin | (Via Auth trigger) | Own data (except role) | N/A |
| **announcements** | Public: everyone<br>RT-only: same RT<br>Private: author + Super Admin | RT Admin (own RT), Super Admin | Author + Super Admin | Author + Super Admin |
| **products** | Everyone (active only) | Authenticated users | Seller only | Seller + Super Admin |
| **reports** | Reporter, Assigned RT Admin, Super Admin | Residents (own RT) | Assigned RT Admin, Super Admin | Super Admin |
| **report_timeline** | Users with report access | System (triggers) | N/A | N/A |
| **ads_banners** | Everyone (active only) | Super Admin | Super Admin | Super Admin |
| **product_highlights** | Owner + Super Admin | Super Admin | Super Admin | Super Admin |

---

## Implementation Notes

### 1. Supabase Auth Integration

The `users` table links to Supabase Auth via `auth_id`:

```sql
-- Trigger auto-creates user record when auth user signs up
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION sync_user_from_auth();
```

### 2. Helper Functions

Use these RPC functions in your Next.js code:

```typescript
// Get current user's RT code
const { data: rtCode } = await supabase.rpc('get_current_user_rt');

// Get current user's role
const { data: role } = await supabase.rpc('get_current_user_role');

// Check if user is verified
const { data: isVerified } = await supabase.rpc('is_user_verified');
```

### 3. Migration Steps

1. Run the schema SQL in Supabase SQL Editor
2. Enable RLS (already included in schema)
3. Create initial Super Admin manually:

```sql
-- After running schema, create super admin
INSERT INTO users (auth_id, full_name, email, role, is_verified)
VALUES ('YOUR-AUTH-UUID', 'Super Admin', 'admin@mundam.id', 'super_admin', TRUE);
```

### 4. Testing RLS Policies

```sql
-- Test as a specific user
SET LOCAL request.jwt.claims.sub = 'USER-AUTH-ID';

-- Now query the reports table - should only show accessible reports
SELECT * FROM reports;
```

---

## Security Best Practices

1. **Always use `auth.uid()`** - Never trust client-provided user IDs
2. **Test RLS thoroughly** - Use Supabase's RLS testing features
3. **Least privilege** - Users only get access to what they need
4. **Audit trail** - `report_timeline` tracks all changes
5. **Super Admin oversight** - Super Admin can access everything for moderation

---

## Next Steps

1. Run the schema in Supabase
2. Set up Supabase Auth providers (Email, Phone)
3. Create admin seeding script
4. Implement Next.js API routes using Supabase client
5. Add frontend RLS-aware data fetching
