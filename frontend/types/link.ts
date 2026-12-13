export interface LinkRecord {
  id: number;
  short_code: string;
  original_url: string;
  clicks: number;
  created_at: string;
}

export interface ApiErrorPayload {
  error?: string;
}
