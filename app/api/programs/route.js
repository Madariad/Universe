import { collectionHandlers } from '@/lib/crud';
import { PROGRAM_CONFIG, PROFILES } from '@/lib/constants';
import { fillEmpty } from '@/lib/transforms';

export const dynamic = 'force-dynamic';

const h = collectionHandlers('program', {
  ...PROGRAM_CONFIG,
  transform: fillEmpty(PROGRAM_CONFIG.fields),
  orderBy: [{ profile: 'asc' }, { nameRu: 'asc' }],
  where: (params) => {
    const profile = params.get('profile');
    return PROFILES.includes(profile) ? { profile } : undefined;
  },
});

export const GET = h.GET;
export const POST = h.POST;
