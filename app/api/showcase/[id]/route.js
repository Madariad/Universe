import { itemHandlers } from '@/lib/crud';
import { SHOWCASE_CONFIG } from '@/lib/constants';

const h = itemHandlers('showcase', SHOWCASE_CONFIG);

export const PUT = h.PUT;
export const DELETE = h.DELETE;
