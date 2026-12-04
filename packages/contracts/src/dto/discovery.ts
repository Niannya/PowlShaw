import type { BulletinRow } from "../entities/discovery.ts";

export interface PublicBulletinDto {
  bodyHtml: string;
  /** Optional sanitized HTML for `/home` accordion expansion (`09 §4`, `D72`). */
  detailHtml: string | null;
  isPinned: boolean;
  publishedAt: string;
}

export function toPublicBulletinDto(row: BulletinRow): PublicBulletinDto {
  return {
    bodyHtml: row.body_html,
    detailHtml: row.detail_html,
    isPinned: row.is_pinned === 1,
    publishedAt: row.published_at,
  };
}
