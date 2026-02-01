

export interface Link {
  label: string;
  url: string;
  icon: string;
}

export interface SiteConfig {
  id?: number;
  name: string;
  handle: string;
  bio: string;
  avatar: string;
  links: Link[];
}

export interface Game {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  rating: number;
  reviews: string;
  description: string;
  iconUrl: string;
  bannerUrl: string;
  screenshots: string[];
  downloadUrl: string;
  premiumDownloadUrl?: string; // Link direto para premium
  size: string;
  ageRating: string;
  developer: string;
  isFeatured?: boolean;
  badge?: string; // Novo campo para selos (Novo, Em Alta, etc)
  badgeColor?: string; // Cor do selo: nomes (red, green) ou HEX (#10b981)
}

export interface Category {
  id: number;
  name: string;
}

export interface GameRequest {
  id: string;
  user_id: string;
  game_title: string;
  platform: string;
  additional_notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface PremiumRequest {
  id: string;
  user_id: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at?: string;
  expires_at?: string; // Coluna do banco de dados
}

export interface Report {
  id: string;
  game_id: string;
  game_title: string;
  message: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string | null;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'welcome';
  action_url?: string;
  action_label?: string;
  is_read: boolean;
  created_at: string;
}

export interface UserSettings {
  theme: 'dark' | 'light';
  language: 'pt-BR' | 'en-US' | 'es-ES' | 'fr-FR' | 'de-DE';
  push_enabled: boolean;
  terms_accepted?: boolean;
}

export type Tab = 'today' | 'games' | 'search' | 'profile' | 'notifications' | 'settings';