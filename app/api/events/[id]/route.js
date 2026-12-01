import { itemHandlers } from '@/lib/crud';
import { EVENT_CONFIG } from '@/lib/constants';
import { eventTransform } from '@/lib/transforms';

const h = itemHandlers('event', { ...EVENT_CONFIG, transform: eventTransform });

export const PUT = h.PUT;
export const DELETE = h.DELETE;
