import { collectionHandlers } from '@/lib/crud';
import { SHOWCASE_CONFIG } from '@/lib/constants';
import { fillEmpty } from '@/lib/transforms';

export const dynamic = 'force-dynamic';

const h = collectionHandlers('showcase', {
  ...SHOWCASE_CONFIG,
  transform: fillEmpty(SHOWCASE_CONFIG.fields),
  orderBy: [{ kind: 'desc' }, { createdAt: 'asc' }],
});

export const GET = h.GET;
export const POST = h.POST;
