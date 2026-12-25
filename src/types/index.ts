export type ArticleStatus =
  | 'draft'
  | 'in_review'
  | 'changes_requested'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'unpublished'
  | 'rejected';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type UserRole = 'journalist' | 'editor' | 'chief_editor' | 'admin';

export type PitchStatus = 'planned' | 'investigating' | 'producing' | 'done' | 'cancelled';
export type PitchPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  public_name: string;
  slug: string | null;
  bio: string | null;
  specialties: string[] | null;
  photo_url: string | null;
  links: { label?: string; url?: string }[];
  approval_status: ApprovalStatus;
  created_at: string;
  updated_at: string;
}

export interface Role {
  user_id: string;
  role: UserRole;
  assigned_by: string | null;
  assigned_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  display_order: number;
  image_url: string | null;
  seo: Record<string, string>;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  body: string;
  author_id: string | null;
  category_id: string | null;
  status: ArticleStatus;
  featured_image_url: string | null;
  featured_image_alt: string | null;
  featured_image_caption: string | null;
  featured_image_credit: string | null;
  seo: Record<string, string>;
  published_at: string | null;
  scheduled_for: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleWithRelations extends Article {
  profiles?: Pick<Profile, 'id' | 'public_name' | 'slug' | 'photo_url'> | null;
  categories?: Pick<Category, 'id' | 'name' | 'slug'> | null;
  article_tags?: { tag: string }[];
}

export interface ArticleRevision {
  id: string;
  article_id: string;
  version: number;
  title: string | null;
  body: string | null;
  changed_by: string | null;
  reason: string | null;
  created_at: string;
}

export interface EditorialComment {
  id: string;
  article_id: string;
  author_id: string;
  comment: string;
  is_internal: boolean;
  created_at: string;
  profiles?: Pick<Profile, 'public_name' | 'photo_url'> | null;
}

export interface Pitch {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  assignee_id: string | null;
  priority: PitchPriority;
  status: PitchStatus;
  due_date: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, 'name' | 'slug'> | null;
  profiles?: Pick<Profile, 'public_name' | 'slug'> | null;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  file_url: string;
  file_type: string;
  file_size: number | null;
  width: number | null;
  height: number | null;
  alt_text: string | null;
  caption: string | null;
  credit: string | null;
  source: string | null;
  uploaded_by: string | null;
  is_public: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  category: string;
  message: string;
  created_at: string;
  handled: boolean;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  resource: string | null;
  resource_id: string | null;
  result: string;
  justification: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  profiles?: Pick<Profile, 'public_name' | 'slug'> | null;
}

export interface SiteSetting {
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

export interface JournalistAccessLog {
  id: string;
  user_id: string;
  action: 'login' | 'logout';
  user_agent: string | null;
  created_at: string;
  profiles?: Pick<Profile, 'public_name' | 'email' | 'photo_url'> | null;
}
