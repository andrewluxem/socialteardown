import type { PostFormat } from './schemas';

export const FORMAT_LABELS: Record<PostFormat, string> = { image: 'Image', carousel: 'Carousel', reel: 'Reel' };

/** What the board shows for a post: its first caption line, or a stand-in. */
export function postTitle(p: { caption_first_line: string; format: PostFormat }): string {
  return p.caption_first_line.trim() || `${FORMAT_LABELS[p.format]} with no caption`;
}
