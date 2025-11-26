import { supabase } from './supabase';

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getUserCompany(userId: string) {
  const { data } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', userId)
    .single();
  return data?.company_id;
}

export async function getCompanyData(companyId: string) {
  const { data } = await supabase
    .from('companies')
    .select('*')
    .eq('id', companyId)
    .single();
  return data;
}