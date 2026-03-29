# 📄 Product Requirements Document (PRD): Mundam Community Portal & Marketplace

## 1. Project Overview
* **Project Name:** Mundam Kelurahan Portal
* **Description:** A hyper-local, web-based digital platform for the residents of Kelurahan Mundam, Dumai. It serves as an RT (Neighborhood) information center, citizen reporting system, and an exclusive marketplace/services directory for the local community.
* **Target Users:** Residents of Mundam, RT Heads (Neighborhood Leaders), and System Owner (Super Admin / Private Entity).
* **Primary Platform:** Web Application strictly utilizing a **Mobile-First Design** approach (PWA-ready, optimized to look and feel like a native mobile app).

## 2. User Roles & Permissions (Role-Based Access Control)
1. **Guest (Unauthenticated User):**
   * Can view the homepage, public announcements (Kelurahan level), and the product/services catalog.
   * **Restriction:** Cannot view the seller's WhatsApp number and cannot submit reports.
2. **Verified Resident:**
   * **Authentication:** Registers using KTP (ID Card) NIK or a "Unique RT Code" (e.g., `MUNDAM-01` provided by their local RT).
   * **Permissions:** Can post products/services, view seller contact info (WhatsApp integration), submit private reports to their specific RT, and view announcements specific to their RT.
3. **RT Admin (Neighborhood Head):**
   * **Authentication:** Accounts are manually created by the Super Admin.
   * **Permissions:** Can create, edit, and delete announcements specifically for their RT residents. Can view, update status, and respond to the "Lapor RT" (Ticketing System) submitted by their residents.
4. **Super Admin (System Owner):**
   * **Permissions:** Full control of the platform. Can create RT Admin accounts, moderate content (delete violating posts/products), manage Ads banner placements, and view platform analytics.

## 3. Core Features (MVP)
* **Local Marketplace & Services Directory:**
   * Product/service catalog prioritizing **COD (Cash on Delivery)** or direct meetups.
   * Direct "Chat via WhatsApp" button integration for every product (No internal payment gateway required).
* **Segmented Announcement System:**
   * Filtered announcement feed. Residents only see announcements from their specific RT and general Kelurahan-wide announcements.
* **Lapor RT (Citizen Ticketing System):**
   * Complaint/reporting form (infrastructure, security, health).
   * **Privacy:** Reports are strictly private and only visible to the resident who submitted it and their respective RT Admin.
* **Panic Button (Emergency Contacts):**
   * A static page providing 1-click quick access to local emergency numbers (Local Police/Bhabinkamtibmas, Clinic/Puskesmas, Dumai Fire Department).

## 4. Monetization Strategy
* **Local Ads Banners:** Static ad slots on the homepage (header/in-feed) rented out to larger local businesses in Dumai (e.g., hardware stores, motorcycle dealerships).
* **Product "Bump" / Highlight:** Micro-transaction feature allowing residents to pay a small fee to pin their product to the top of the marketplace feed for a specific duration (e.g., 3 days).
* **Premium SME Badge:** A low-cost monthly subscription for local SMEs to get a "Verified" checkmark badge, making their profile look professional and boosting their products in the algorithm.

## 5. UI/UX & Design Guidelines
* **Navigation:** Must use a **Bottom Navigation Bar** (standard mobile app style) with 4 main tabs: **Home, Market, Report, Profile**.
* **Performance & Accessibility:** Lightweight, fast-loading UI. Large, touch-friendly buttons and minimal heavy animations to accommodate varying internet speeds.

## 6. Recommended Tech Stack
* **Frontend:** Next.js (React) + Tailwind CSS + shadcn/ui (for fast, mobile-responsive UI components).
* **Backend & Database:** Supabase or Firebase (BaaS for authentication, database, and image storage).
