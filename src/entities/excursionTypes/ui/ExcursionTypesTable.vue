<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { useExcursionTypesStore } from '../model';
import { useRouter } from 'vue-router';
import { RouteNames } from '@/app/router/RouteNames.enum';

import BaseTable from '@/shared/ui/table/BaseTable.vue';
import ConfirmDialog from '@/shared/ui/ConfirmDialog.vue';
import { useToast } from '@/shared/lib/useToasts';
import { TrashIcon, EditIcon } from '@/shared/ui/icons';
import type { ITableConfig } from '@/shared/config/interfaces/table.interface';
import type { IExcursionType } from '../model/types';
import type { ApiError } from '@/shared/api/types';
import { storeToRefs } from 'pinia';
import { useQueryFilters } from '@/shared/lib/useQueryFilters';
import { excursionTypeSchema } from '../model/excursion-type.schema';

const router = useRouter();
const store = useExcursionTypesStore();

const { filters, updateFilters } = useQueryFilters(excursionTypeSchema);

const { excursionTypes, pagination } = storeToRefs(store);

watch(
	filters,
	(newFilters) => {
		store.getExcursionTypes(newFilters);
	},
	{ immediate: true, deep: true }
);

const tablePagination = computed(() => ({
	page: filters.value.page,
	limit: filters.value.limit,
	lastPage: pagination.value?.lastPage ?? 0,
	total: pagination.value?.total ?? 0
}));

const tableDataConfig = shallowRef<ITableConfig<IExcursionType>[]>([
	{
		label: 'Название',
		propertyName: 'name',
		cellWidth: '240px'
	},
	{ label: 'На главной', propertyName: 'showOnHome', cellWidth: '130px' },
	{ label: 'Порядок на главной', propertyName: 'homeOrder', cellWidth: '170px' },
	{ label: 'Активен', propertyName: 'active', cellWidth: '110px' }
] as const);

const openExcursionType = (item: IExcursionType) => {
	router.push({ name: RouteNames.EditExcursionType, params: { id: item._id } });
};

const { show } = useToast();

const excursionTypeToDelete = shallowRef<IExcursionType | null>(null);

const askDeleteExcursionType = (item: IExcursionType) => {
	excursionTypeToDelete.value = item;
};

const confirmDeleteExcursionType = async () => {
	const item = excursionTypeToDelete.value;
	excursionTypeToDelete.value = null;
	if (!item) return;
	try {
		await store.deleteExcursionType(item._id);
		await store.getExcursionTypes(filters.value);
		show('Тип экскурсии удалён', 'success');
	} catch (err) {
		console.error(err);
		const messages = (err as ApiError)?.data;
		if (Array.isArray(messages) && messages.length) {
			messages.forEach((message) => show(message, 'error'));
		} else {
			show('Не удалось удалить тип экскурсии', 'error');
		}
	}
};
</script>
<template>
	<div class="flex h-full min-h-0 flex-col gap-4">
		<BaseTable
			:table-data-config="tableDataConfig"
			:table-data="excursionTypes"
			:pagination="tablePagination"
			empty-text="Типы экскурсий не созданы"
			sticky-header
			clickable-rows
			@update-filters="updateFilters"
			@row-click="openExcursionType"
		>
			<template #cell(name)="{ value }">
				<span class="font-medium text-slate-900">{{ value }}</span>
			</template>
			<template #cell(showOnHome)="{ value }">
				<span
					class="rounded-lg px-2 py-1 text-xs font-semibold"
					:class="
						value
							? 'bg-deep-teal/10 text-deep-teal'
							: 'bg-slate-100 text-slate-500'
					"
				>
					{{ value ? 'Да' : 'Нет' }}
				</span>
			</template>
			<template #cell(active)="{ value }">
				<span
					class="rounded-lg px-2 py-1 text-xs font-semibold"
					:class="
						value
							? 'bg-deep-teal/10 text-deep-teal'
							: 'bg-slate-100 text-slate-500'
					"
				>
					{{ value ? 'Да' : 'Нет' }}
				</span>
			</template>
			<template #actions="{ item }">
				<div class="flex items-center gap-1">
					<button
						type="button"
						class="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-deep-teal"
						title="Редактировать"
						@click.stop="openExcursionType(item)"
					>
						<EditIcon fill="currentColor" :width="20" :height="20" />
					</button>
					<button
						type="button"
						class="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
						title="Удалить"
						@click.stop="askDeleteExcursionType(item)"
					>
						<TrashIcon fill="currentColor" :width="20" :height="20" />
					</button>
				</div>
			</template>
		</BaseTable>
		<ConfirmDialog
			:open="!!excursionTypeToDelete"
			title="Удалить тип экскурсии?"
			:message="`Тип «${excursionTypeToDelete?.name}» будет удалён без возможности восстановления.`"
			@confirm="confirmDeleteExcursionType"
			@cancel="excursionTypeToDelete = null"
		/>
	</div>
</template>
