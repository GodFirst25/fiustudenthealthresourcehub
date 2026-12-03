export type IconName =
  | "arrow"
  | "calendar"
  | "chat"
  | "chevron"
  | "clock"
  | "heart"
  | "location"
  | "menu"
  | "phone"
  | "search"
  | "shield"
  | "spark"
  | "user"
  | "x";

export type Resource = {
  id: number;
  title: string;
  type: string;
  category: string;
  blurb: string;
  location: string;
  availability: string;
  hours?: string;
  icon: IconName;
  tint: "lavender" | "mint" | "peach" | "blue";
  services: string[];
  website: string;
  phone: string;
  keywords?: string[];
  audience?: string[];
  viewCount?: number;
  searchCount?: number;
  lastReviewed?: string | null;
  isActive?: boolean;
};
