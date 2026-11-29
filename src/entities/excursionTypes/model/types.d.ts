import type { components } from '@/shared/api/schema';

export type IExcursionType = components['schemas']['ExcursionType'];
// тип в админском списке — со счётчиками экскурсий (FEAT-022 бэкенда)
export type IAdminExcursionType =
	components['schemas']['AdminExcursionTypeDto'];
export type CreateExcursionTypeDto =
	components['schemas']['CreateExcursionTypeDto'];
export type EditExcursionTypeDto =
	components['schemas']['UpdateExcursionTypeDto'] & { _id: string };
