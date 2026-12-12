export type profile_completion_data = {
  phone: string | null;
  data_consent_at: string | null;
  data_consent_version: string | null;
  profile_completed_at: string | null;
};

export function is_profile_complete(data: profile_completion_data): boolean {
  return Boolean(data.phone?.trim()) && Boolean(data.data_consent_at);
}
