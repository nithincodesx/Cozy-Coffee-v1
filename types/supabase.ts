export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  locale: string;
  home_city: string | null;
  created_at: string;
  updated_at: string;
};

export type CoffeeType = {
  id: string;
  slug: string;
  name: string;
  image_url: string | null;
  description: string;
  brewing_method: string;
  created_at: string;
};

export type ForumPost = {
  id: string;
  title: string;
  content: Json;
  category: string;
  upvote_count: number;
  user_id: string;
  created_at: string;
  updated_at: string;
};

export type ForumComment = {
  id: string;
  post_id: string;
  content: Json;
  user_id: string;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
};
