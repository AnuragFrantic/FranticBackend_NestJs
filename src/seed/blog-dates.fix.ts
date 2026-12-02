import type { ContentService } from '../content/content.service.js';

/**
 * One-time backfill, runs on every start-up: blog posts published before the admin panel
 * started auto-stamping `publishedAt` (see ContentService.create/update) show "—" instead of a
 * date. Each one is stamped with its own `createdAt` — the one real date already on record for
 * it — never an invented date. Only touches posts that are published and still have none.
 */
export async function fixBlogDates(content: ContentService) {
  const posts = (await content.list('blogs')) as Array<Record<string, unknown>>;
  const missing = posts.filter((p) => p.status === 'published' && !p.publishedAt);
  for (const p of missing) {
    await content.update('blogs', String(p._id), { publishedAt: p.createdAt });
  }
  if (missing.length) console.log(`Backfilled a publish date (from its own creation date) for ${missing.length} blog post(s).`);
}
