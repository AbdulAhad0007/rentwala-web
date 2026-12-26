export type ISODateString = string;
export type Paise = number;
export type PricingUnit = 'hour' | 'day' | 'week' | 'month';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  active_listings?: number;
}

export interface ListingSearchResult {
  id: string;
  title: string;
  category_id: string;
  category_slug: string;
  category_name: string;
  lat: number;
  lng: number;
  is_exact_location: boolean;
  locality: string | null;
  city: string | null;
  distance_m: number;
  cover_image_path: string | null;
  display_unit: PricingUnit;
  display_price_paise: Paise;
  quote_total_paise: Paise | null;
  available_until: ISODateString | null;
  seconds_until_expiry: number | null;
  owner_verified: boolean;
  rating_avg: number | null;
  rating_count: number;
  server_time: ISODateString;
}

export interface SearchParamsInput {
  lat: number;
  lng: number;
  radius_m?: number;
  start_at?: Date | string;
  end_at?: Date | string;
  duration_minutes?: number;
  category_ids?: string[];
  min_price_paise?: number;
  max_price_paise?: number;
  query?: string;
  limit?: number;
  offset?: number;
}

export interface Msg91WidgetConfig {
  widgetId: string;
  tokenAuth: string;
}
