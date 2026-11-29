import { defineStore } from 'pinia';
import type {
	IExcursionType,
	IAdminExcursionType,
	CreateExcursionTypeDto,
	EditExcursionTypeDto
} from './types';
import { excursionTypesApi } from '../api';
import type { IPagination } from '@/shared/config/interfaces/pagination.interface';

export const useExcursionTypesStore = defineStore('useExcursionTypesStore', {
	state: () =>
		<
			{
				excursionTypes: IAdminExcursionType[];
				pagination: null | IPagination;
			}
		>{
			excursionTypes: [],
			pagination: null
		},
	actions: {
		async getExcursionTypes(
			params?: Record<string, string | number | boolean>
		): Promise<void> {
			const response = await excursionTypesApi.getExcursionTypes(params);
			this.excursionTypes = response?.data;
			this.pagination = response?.meta?.pagination ?? null;
		},

		async getExcursionType(id: string) {
			return await excursionTypesApi.getExcursionType(id);
		},

		async createExcursionType(
			excursionType: CreateExcursionTypeDto
		): Promise<void> {
			return await excursionTypesApi.createExcursionType(excursionType);
		},

		async editExcursionType(
			excursionType: EditExcursionTypeDto
		): Promise<IExcursionType> {
			return await excursionTypesApi.editExcursionType(excursionType);
		},

		async deleteExcursionType(id: string): Promise<void> {
			await excursionTypesApi.deleteExcursionType(id);
		},

		async reorderExcursionTypes(ids: string[]): Promise<void> {
			await excursionTypesApi.reorderExcursionTypes(ids);
		}
	}
});
