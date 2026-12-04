/** Storage row from 09 §4 (`D72` accordion detail columns). */
export interface BulletinRow {
  id: string;
  body_md: string;
  body_html: string;
  /** Optional expanded detail markdown for `/home` accordion (`09 §4`). */
  detail_markdown: string | null;
  /** Optional sanitized HTML for `/home` accordion (`09 §4`). */
  detail_html: string | null;
  author_user_id: string;
  is_pinned: 0 | 1;
  published_at: string;
  created_at: string;
}
