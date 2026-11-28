import type { components } from '@/shared/api/schema';

export type IExcursionType = components['schemas']['ExcursionType'];
export type CreateExcursionTypeDto =
	components['schemas']['CreateExcursionTypeDto'];
export type EditExcursionTypeDto =
	components['schemas']['UpdateExcursionTypeDto'] & { _id: string };
