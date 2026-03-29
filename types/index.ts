/**
 * User role enumeration matching the database schema
 */
export type UserRole = 'resident' | 'rt_admin' | 'super_admin';

/**
 * Extended user profile from the users table
 */
export interface UserProfile {
  id: string;
  auth_id: string;
  nik: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  rt_code: string | null;
  rw_code: string | null;
  address: string | null;
  avatar_url: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Session user with profile data
 */
export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  rt_code: string | null;
  is_verified: boolean;
  full_name: string;
}

/**
 * Report status enumeration
 */
export type ReportStatus = 'pending' | 'in_progress' | 'resolved' | 'rejected';

/**
 * Report entity
 */
export interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  status: ReportStatus;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  images: string[] | null;
  reporter_id: string;
  assigned_rt: string;
  admin_response: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Announcement entity
 */
export interface Announcement {
  id: string;
  title: string;
  content: string;
  target_rt: string | null;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  visibility: 'public' | 'rt_only' | 'private';
  image_url: string | null;
  author_id: string;
  published_at: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Product entity
 */
export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string | null;
  images: string[] | null;
  condition: 'new' | 'like_new' | 'good' | 'fair';
  delivery_method: 'cod' | 'meetup' | 'delivery' | 'mixed';
  whatsapp_number: string;
  is_highlighted: boolean;
  highlighted_until: string | null;
  seller_id: string;
  status: 'active' | 'sold' | 'inactive';
  views_count: number;
  created_at: string;
  updated_at: string;
}

/**
 * Ad banner entity
 */
export interface AdBanner {
  id: string;
  title: string;
  image_url: string;
  target_url: string | null;
  position: 'header' | 'in_feed' | 'sidebar' | 'footer';
  target_rt: string | null;
  advertiser_name: string;
  advertiser_contact: string | null;
  start_date: string;
  end_date: string;
  is_active: boolean;
  clicks_count: number;
  impressions_count: number;
  created_at: string;
  updated_at: string;
}

/**
 * API Response types
 */
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}

/**
 * Form validation error type
 */
export interface FormErrors {
  [key: string]: string;
}
