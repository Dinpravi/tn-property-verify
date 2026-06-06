// ─── User & Auth ───────────────────────────────────────────────────────────

export type UserRole = 'buyer' | 'broker' | 'promoter' | 'admin';

export type SubscriptionPlan =
  | 'free'
  | 'buyer_premium'
  | 'broker_basic'
  | 'promoter_basic';

export interface User {
  id: string;
  phone: string;
  name: string;
  email?: string;
  role: UserRole;
  rera_id?: string;
  pan?: string;
  profile_photo?: string;
  verified: boolean;
  subscription_plan: SubscriptionPlan;
  subscription_expiry?: string;
  language: 'en' | 'ta';
  fcm_token?: string;
  created_at: string;
}

// ─── Property ──────────────────────────────────────────────────────────────

export type PropertyType = 'plot' | 'flat' | 'house' | 'villa' | 'commercial';
export type PropertyStatus = 'active' | 'sold' | 'pending' | 'rejected';

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  price: number;
  price_per_sqft: number;
  area_sqft: number;
  survey_number?: string;
  latitude: number;
  longitude: number;
  address: string;
  area: string;
  city: string;
  district: string;
  pincode: string;
  owner_id: string;
  broker_id?: string;
  rera_number?: string;
  rera_verified: boolean;
  patta_verified: boolean;
  ec_verified: boolean;
  flood_zone?: string;
  land_use_zone?: string;
  trust_score: number;
  status: PropertyStatus;
  featured: boolean;
  views: number;
  created_at: string;
  // joined fields
  owner?: Partial<User>;
  broker?: Partial<User>;
  documents?: Document[];
  amenities?: AmenityCache[];
  photos?: string[];
  video_url?: string;
}

// ─── Document ──────────────────────────────────────────────────────────────

export type DocumentType =
  | 'patta'
  | 'ec'
  | 'rera_certificate'
  | 'dtcp_approval'
  | 'cmda_approval'
  | 'sale_deed'
  | 'other';

export interface Document {
  id: string;
  property_id: string;
  type: DocumentType;
  url: string;
  verified: boolean;
  uploaded_at: string;
}

// ─── Amenities ─────────────────────────────────────────────────────────────

export type AmenityType =
  | 'school'
  | 'hospital'
  | 'railway_station'
  | 'bus_stand'
  | 'airport'
  | 'highway'
  | 'metro'
  | 'mall'
  | 'bank';

export interface AmenityCache {
  id: string;
  property_id: string;
  type: AmenityType;
  name: string;
  distance_km: number;
  rating?: number;
  place_id?: string;
  fetched_at: string;
}

// ─── Government Projects ───────────────────────────────────────────────────

export type GovtProjectType =
  | 'metro'
  | 'highway'
  | 'sipcot'
  | 'tidco'
  | 'smart_city'
  | 'airport'
  | 'port'
  | 'other';

export type GovtProjectStatus =
  | 'announced'
  | 'approved'
  | 'ongoing'
  | 'completed';

export interface GovtProject {
  id: string;
  name: string;
  type: GovtProjectType;
  description: string;
  status: GovtProjectStatus;
  latitude: number;
  longitude: number;
  radius_km: number;
  district: string;
  expected_year?: number;
  source_url?: string;
  created_at: string;
}

// ─── Leads ─────────────────────────────────────────────────────────────────

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'site_visit'
  | 'negotiating'
  | 'closed'
  | 'lost';

export interface Lead {
  id: string;
  property_id: string;
  buyer_id: string;
  broker_id?: string;
  promoter_id: string;
  status: LeadStatus;
  notes?: string;
  created_at: string;
  // joined
  property?: Partial<Property>;
  buyer?: Partial<User>;
}

// ─── Messages ──────────────────────────────────────────────────────────────

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  property_id?: string;
  content: string;
  read: boolean;
  created_at: string;
}

export interface ChatThread {
  other_user: Partial<User>;
  property?: Partial<Property>;
  last_message: Message;
  unread_count: number;
}

// ─── Reviews ───────────────────────────────────────────────────────────────

export interface Review {
  id: string;
  reviewer_id: string;
  reviewed_id: string;
  property_id?: string;
  rating: number;
  comment: string;
  created_at: string;
  reviewer?: Partial<User>;
}

// ─── Subscriptions ─────────────────────────────────────────────────────────

export type SubscriptionStatus = 'active' | 'expired' | 'cancelled' | 'trial';

export interface Subscription {
  id: string;
  user_id: string;
  plan: SubscriptionPlan;
  razorpay_subscription_id?: string;
  amount: number;
  status: SubscriptionStatus;
  start_date: string;
  end_date: string;
  created_at: string;
}

// ─── Complaints ────────────────────────────────────────────────────────────

export type ComplaintStatus =
  | 'open'
  | 'under_review'
  | 'resolved'
  | 'closed';

export interface Complaint {
  id: string;
  buyer_id: string;
  against_id: string;
  property_id?: string;
  description: string;
  evidence_urls: string[];
  status: ComplaintStatus;
  admin_notes?: string;
  created_at: string;
}

// ─── Alerts ────────────────────────────────────────────────────────────────

export type AlertType = 'new_listing' | 'price_drop' | 'govt_project';

export interface Alert {
  id: string;
  user_id: string;
  type: AlertType;
  district?: string;
  min_price?: number;
  max_price?: number;
  property_type?: PropertyType;
  active: boolean;
  created_at: string;
}

// ─── Price Trends ──────────────────────────────────────────────────────────

export interface PriceTrend {
  id: string;
  district: string;
  area: string;
  price_per_sqft: number;
  recorded_month: string;
  created_at: string;
}

// ─── UI helpers ────────────────────────────────────────────────────────────

export interface FilterState {
  type?: PropertyType;
  district?: string;
  min_price?: number;
  max_price?: number;
  verified_only?: boolean;
  sort_by?: 'price_asc' | 'price_desc' | 'newest' | 'distance' | 'rating';
}
