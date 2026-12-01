import { collectionHandlers } from '@/lib/crud';
import { EVENT_CONFIG } from '@/lib/constants';
import { eventTransform } from '@/lib/transforms';

export const dynamic = 'force-dynamic';

const h = collectionHandlers('event', {
  ...EVENT_CONFIG,
  transform: eventTransform,
  orderBy: { startsAt: 'asc' },
  // ?upcoming=1 — только предстоящие мероприятия
  where: (params) => (params.get('upcoming') ? { startsAt: { gte: new Date() } } : undefined),
});

export const GET = h.GET;
export const POST = h.POST;
