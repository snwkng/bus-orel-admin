import { api } from '@/shared/api/api';
import type {
	IExcursionType,
	IAdminExcursionType,
	CreateExcursionTypeDto,
	EditExcursionTypeDto
} from '../model/types';
import type { ApiResponse } from '@/shared/api/types';
import { omitMetaFields } from '@/shared/lib/omitMetaFields';

export const excursionTypesApi = {
	getExcursionTypes: async (
		params?: Record<string, string | number | boolean>
	): Promise<ApiResponse<IAdminExcursionType[]>> => {
		return await api.get<IAdminExcursionType[]>(
			'/api/admin/excursion-types',
			{
				params
			}
		);
	},

	getExcursionType: async (id: string): Promise<IExcursionType> => {
		const response = await api.get<IExcursionType>(
			'/api/admin/excursion-types/' + id
		);
		return response.data;
	},

	createExcursionType: async (
		excursionType: CreateExcursionTypeDto
	): Promise<void> => {
		await api.post<void>('/api/admin/excursion-types', excursionType);
	},

	editExcursionType: async (
		excursionType: EditExcursionTypeDto
	): Promise<IExcursionType> => {
		const url = `/api/admin/excursion-types/${excursionType._id}`;

		const response = await api.put<IExcursionType>(
			url,
			omitMetaFields(excursionType)
		);
		return response.data;
	},

	deleteExcursionType: async (id: string): Promise<void> => {
		await api.delete('/api/admin/excursion-types/' + id);
	},

	reorderExcursionTypes: async (ids: string[]): Promise<void> => {
		await api.put('/api/admin/excursion-types/order', { ids });
	}
};
