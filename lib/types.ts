export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'superadmin';
  is_active: boolean;
  created_at: string;
};

export type Alert = {
  id: string;
  anonymous_reporter_hash: string;
  category_id: number;
  title: string;
  description: string | null;
  latitude: number;
  longitude: number;
  distance_to_incident: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'unverified' | 'confirmed' | 'resolved' | 'false_alarm';
  credibility_score: number;
  confidence_level: 'low' | 'medium' | 'high';
  visibility_radius_km: number;
  is_emergency: boolean;
  is_sensitive: boolean;
  source: 'mobile' | 'sms' | 'admin';
  created_at: string;
  updated_at: string;
};

export type Category = {
  id: number;
  name_fr: string;
  name_bm: string;
  icon: string;
  color: string;
  is_active: boolean;
  created_by_admin: boolean;
};

export type User = {
  id: string;
  phone: string;
  name: string | null;
  language: 'fr' | 'bm';
  is_verified: boolean;
  reputation_score: number;
  mode_low_bandwidth: boolean;
  is_suspended: boolean;
  created_at: string;
};

export type SystemConfig = {
  key: string;
  value: Record<string, unknown>;
};

export type ModerationRequest = {
  reason: string;
};
