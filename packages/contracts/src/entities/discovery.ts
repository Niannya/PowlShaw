/** Storage row from 09 §5.1. */
export interface BulletinRow {
  id: string;
  body_md: string;
  body_html: string;
  author_user_id: string;
  is_pinned: 0 | 1;
  published_at: string;
  created_at: string;
}
