import '../../docs/extend-zod';
import { z } from 'zod';

export const RemovedMenuItemResponseDto = z.object({}).openapi('RemovedMenuItemResponse');

export type RemovedMenuItemResponseDto = z.infer<typeof RemovedMenuItemResponseDto>;
