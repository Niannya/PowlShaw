import type { BulletinRow } from "../entities/discovery";

export interface PublicBulletinDto {
  bodyHtml: string;
  isPinned: boolean;
  publishedAt: string;
}

export function toPublicBulletinDto(row: BulletinRow): PublicBulletinDto {
  return {
    bodyHtml: row.body_html,
    isPinned: row.is_pinned === 1,
    publishedAt: row.published_at,
  };
}
