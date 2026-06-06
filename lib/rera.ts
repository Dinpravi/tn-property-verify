import { supabase } from './supabase';

export interface ReraInfo {
  rera_number: string;
  project_name: string;
  promoter_name: string;
  registration_date: string;
  expiry_date: string;
  status: 'valid' | 'expired' | 'cancelled' | 'not_found';
  complaints_count: number;
  tnrera_url: string;
}

// Check RERA number against our Supabase cache; falls back to directing user to tnrera.in
export async function verifyReraNumber(reraNumber: string): Promise<ReraInfo> {
  const clean = reraNumber.trim().toUpperCase();

  // Check cached data in Supabase first
  const { data: property } = await supabase
    .from('properties')
    .select('rera_number, rera_verified, title, owner_id')
    .eq('rera_number', clean)
    .single();

  if (property) {
    return {
      rera_number: clean,
      project_name: property.title,
      promoter_name: '',
      registration_date: '',
      expiry_date: '',
      status: property.rera_verified ? 'valid' : 'not_found',
      complaints_count: 0,
      tnrera_url: `https://tnrera.in/project/details/${clean}`,
    };
  }

  return {
    rera_number: clean,
    project_name: '',
    promoter_name: '',
    registration_date: '',
    expiry_date: '',
    status: 'not_found',
    complaints_count: 0,
    tnrera_url: `https://tnrera.in/project/details/${clean}`,
  };
}

export function getTnreraUrl(reraNumber: string): string {
  return `https://tnrera.in/project/details/${reraNumber.trim().toUpperCase()}`;
}
