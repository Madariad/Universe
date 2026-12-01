import { itemHandlers } from '@/lib/crud';
import { PROGRAM_CONFIG } from '@/lib/constants';

const h = itemHandlers('program', PROGRAM_CONFIG);

export const PUT = h.PUT;
export const DELETE = h.DELETE;
