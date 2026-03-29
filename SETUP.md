# Next.js App Router Setup Guide

## Project Structure

```
/mydam/
├── app/
│   ├── (auth)/                    # Auth routes (public, no bottom nav)
│   │   ├── login/
│   │   │   ├── page.tsx           # Login page
│   │   │   ├── LoginForm.tsx      # Login form component
│   │   │   └── actions.ts         # Login server actions
│   │   └── register/
│   │       ├── page.tsx           # Register page
│   │       ├── RegisterForm.tsx   # Registration form component
│   │       └── actions.ts         # Registration server actions
│   │
│   ├── (dashboard)/               # Protected routes with bottom navigation
│   │   ├── layout.tsx             # Dashboard layout with bottom nav
│   │   ├── home/
│   │   │   └── page.tsx           # Home/dashboard page
│   │   ├── market/
│   │   │   └── page.tsx           # Marketplace page
│   │   ├── report/
│   │   │   └── page.tsx           # Lapor RT (reporting) page
│   │   └── profile/
│   │       └── page.tsx           # User profile page
│   │
│   ├── api/
│   │   └── auth/
│   │       └── callback/
│   │           └── route.ts       # Supabase auth callback handler
│   │
│   ├── layout.tsx                 # Root layout
│   └── globals.css                # Global styles
│
├── lib/
│   ├── supabase/
│   │   ├── browser.ts             # Browser client
│   │   ├── server.ts              # Server client
│   │   └── middleware.ts          # Middleware client
│   ├── auth.ts                    # Auth helper functions
│   ├── auth-actions.ts            # Server actions for auth
│   └── env.ts                     # Environment variables
│
├── types/
│   └── index.ts                   # TypeScript types
│
├── middleware.ts                  # Auth & role-based middleware
└── .env.local.example             # Environment variables template
```

---

## Setup Instructions

### 1. Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Then fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

NEXT_PUBLIC_RT_CODE_PREFIX=MUNDAM
NEXT_PUBLIC_VALID_RT_CODES=MUNDAM-01,MUNDAM-02,MUNDAM-03,MUNDAM-04

NEXT_PUBLIC_SITE_NAME=Mundam Community Portal
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 2. Database Setup

1. Go to your Supabase project → SQL Editor
2. Run the SQL from `supabase/schema.sql`
3. Create an initial Super Admin user manually

### 3. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

---

## Authentication Flow

### Registration with RT Code

1. User visits `/register`
2. Fills in name, email, password
3. **Optional:** Checks "I have an RT Code" and selects their RT
4. If RT Code is provided:
   - Account is **auto-verified** ✓
   - User gets full resident access immediately
5. If no RT Code:
   - User must verify email
   - Must complete verification later with NIK

### Login Flow

1. User visits `/login`
2. Enters email and password
3. Middleware checks role and redirects:
   - **Resident** → `/home`
   - **RT Admin** → `/dashboard`
   - **Super Admin** → `/admin`

---

## Middleware & Role-Based Access Control

### Route Protection

| Route Pattern | Required Role | Description |
|---------------|---------------|-------------|
| `/home`, `/market`, `/report`, `/profile` | Authenticated | Basic user routes |
| `/market/sell`, `/report/submit` | Verified Resident | Must be verified |
| `/dashboard` | RT Admin | RT Admin panel |
| `/admin` | Super Admin | Super Admin panel |

### Middleware Features

- **Session Refresh:** Automatically refreshes Supabase tokens
- **Role Redirects:** Sends users to appropriate dashboard
- **RT Isolation:** RT Admins can only access their RT's data
- **Unauthenticated Redirect:** Sends to login with redirect parameter

---

## RT Code Verification Logic

### How It Works

```typescript
// From app/(auth)/register/actions.ts

export function validateRtCode(rtCode: string): { valid: boolean; message?: string } {
  // 1. Check format: MUNDAM-XX
  const rtCodePattern = /^[A-Z]+-\d{2}$/;
  if (!rtCodePattern.test(normalizedCode)) {
    return { valid: false, message: 'Invalid format' };
  }

  // 2. Check if exists in VALID_RT_CODES
  if (!VALID_RT_CODES.includes(normalizedCode)) {
    return { valid: false, message: 'RT Code not found' };
  }

  return { valid: true };
}
```

### Auto-Verification

When a user registers with a valid RT Code:

```typescript
const isVerified = !!formData.rt_code;
const normalizedRtCode = formData.rt_code?.trim().toUpperCase();

// Update user profile
await supabase
  .from('users')
  .update({
    rt_code: normalizedRtCode,
    is_verified: isVerified,  // ✓ Auto-verified!
  })
  .eq('auth_id', authData.user.id);
```

### Adding New RT Codes

Edit `.env.local`:

```env
NEXT_PUBLIC_VALID_RT_CODES=MUNDAM-01,MUNDAM-02,MUNDAM-03,MUNDAM-04,MUNDAM-05
```

---

## Key Components

### `RegisterForm.tsx`

Features:
- Email/password authentication
- NIK input (optional, for later verification)
- RT Code checkbox + dropdown
- Real-time validation
- Loading states
- Error handling

### `middleware.ts`

Features:
- Session management
- Role-based redirects
- Protected route enforcement
- RT code isolation

### `BottomNavigation` (in dashboard layout)

Dynamic navigation based on role:
- **Residents:** Home, Market, Report, Profile
- **RT Admins:** Home, Market, Report, **Admin**, Profile
- **Super Admin:** Home, Market, Report, **Admin**, Profile

---

## Server Actions

### Registration

```typescript
// Usage in RegisterForm
const result = await registerUser({
  email: 'user@example.com',
  password: 'securepassword',
  full_name: 'John Doe',
  nik: '1234567890123456',  // Optional
  rt_code: 'MUNDAM-01',      // Optional, auto-verifies
  phone: '081234567890',     // Optional
});
```

### Login

```typescript
// Usage in LoginForm
const result = await loginUser({
  email: 'user@example.com',
  password: 'securepassword',
});
```

### Sign Out

```typescript
// Usage in any component
<form action={signOut}>
  <button type="submit">Sign Out</button>
</form>
```

---

## TypeScript Types

Available in `types/index.ts`:

```typescript
type UserRole = 'resident' | 'rt_admin' | 'super_admin';

interface UserProfile {
  id: string;
  role: UserRole;
  rt_code: string | null;
  is_verified: boolean;
  // ... more fields
}

interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  rt_code: string | null;
  is_verified: boolean;
  full_name: string;
}
```

---

## Helper Functions

### Auth Helpers (`lib/auth.ts`)

```typescript
import { getCurrentUser, hasRole, isVerifiedResident } from '@/lib/auth';

// In Server Component
const user = await getCurrentUser();

// Check role
const isAdmin = await hasRole('rt_admin');
const isVerified = await isVerifiedResident();
```

### RPC Helpers (Database Functions)

```typescript
const supabase = await createServerClient();

// Get user's RT code
const { data: rtCode } = await supabase.rpc('get_current_user_rt');

// Get user's role
const { data: role } = await supabase.rpc('get_current_user_role');

// Check verification status
const { data: isVerified } = await supabase.rpc('is_user_verified');
```

---

## Next Steps

1. **Set up Supabase project** and run schema
2. **Configure environment variables**
3. **Test registration flow** with RT Code
4. **Build out marketplace** pages and components
5. **Implement reporting system** (Lapor RT)
6. **Add admin dashboard** for RT Admins
7. **Deploy to production** (Vercel recommended)

---

## Troubleshooting

### "Invalid API key" error
- Check `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Ensure they match your Supabase project settings

### Middleware not redirecting
- Clear browser cookies
- Check middleware matcher in `middleware.ts`
- Ensure Supabase session is being set correctly

### RT Code not auto-verifying
- Check `VALID_RT_CODES` in `.env.local`
- Ensure format matches exactly (case-sensitive)
- Check browser console for validation errors

### RLS policy errors
- Verify schema was run correctly in Supabase
- Check that `auth.users` trigger is working
- Test with Supabase SQL Editor: `SELECT auth.uid();`
