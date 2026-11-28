<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { GripVertical } from '@lucide/vue';
import { useExcursionTypesStore } from '../model';
import type { IExcursionType } from '../model/types';
import ToggleSwitch from '@/shared/ui/ToggleSwitch.vue';
import { ArrowDown } from '@/shared/ui/icons';
import { useToast } from '@/shared/lib/useToasts';

const store = useExcursionTypesStore();
const { excursionTypes } = storeToRefs(store);
const { show } = useToast();

const loading = ref(true);

const loadTypes = async () => {
	// типов немного — забираем все одной страницей
	await store.getExcursionTypes({ limit: 100 });
	loading.value = false;
};

onMounted(loadTypes);

const toggleShowOnHome = async (item: IExcursionType, value: boolean) => {
	const prev = item.showOnHome;
	item.showOnHome = value;
	try {
		await store.editExcursionType({ _id: item._id, showOnHome: value });
	} catch {
		item.showOnHome = prev;
		show('Не удалось обновить тип', 'error');
	}
};

// после перестановки homeOrder переназначается по позиции строки
const applyOrder = async () => {
	const changed: IExcursionType[] = [];
	excursionTypes.value.forEach((type, index) => {
		if (type.homeOrder !== index) {
			type.homeOrder = index;
			changed.push(type);
		}
	});
	if (!changed.length) return;
	try {
		await Promise.all(
			changed.map((type) =>
				store.editExcursionType({ _id: type._id, homeOrder: type.homeOrder })
			)
		);
	} catch {
		show('Не удалось сохранить порядок', 'error');
		await loadTypes();
	}
};

const move = async (index: number, direction: -1 | 1) => {
	const target = index + direction;
	if (target < 0 || target >= excursionTypes.value.length) return;
	const arr = [...excursionTypes.value];
	[arr[index], arr[target]] = [arr[target], arr[index]];
	excursionTypes.value = arr;
	await applyOrder();
};

const dragIndex = ref<number | null>(null);

const onDrop = async (index: number) => {
	if (dragIndex.value === null || dragIndex.value === index) return;
	const arr = [...excursionTypes.value];
	const [moved] = arr.splice(dragIndex.value, 1);
	arr.splice(index, 0, moved);
	excursionTypes.value = arr;
	dragIndex.value = null;
	await applyOrder();
};
</script>
<template>
	<div
		class="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-white shadow-card"
	>
		<div class="h-full w-full overflow-auto">
			<div
				v-if="loading"
				class="px-4 py-12 text-center text-sm text-slate-400"
			>
				Загрузка…
			</div>
			<div
				v-else-if="!excursionTypes.length"
				class="px-4 py-12 text-center text-sm text-slate-400"
			>
				Типы экскурсий не созданы. Сначала добавьте их в разделе «Справочники →
				Типы экскурсий».
			</div>
			<div
				v-for="(type, index) in excursionTypes"
				:key="type._id"
				class="flex items-center gap-x-3 border-b border-slate-100 px-4 py-3 transition-colors hover:bg-slate-50"
				@dragover.prevent
				@drop="onDrop(index)"
			>
				<button
					type="button"
					class="cursor-grab text-slate-300 transition-colors hover:text-slate-500 active:cursor-grabbing"
					title="Перетащите, чтобы изменить порядок"
					draggable="true"
					@dragstart="dragIndex = index"
				>
					<GripVertical :size="18" />
				</button>
				<span class="min-w-0 flex-1 truncate font-medium text-slate-900">
					{{ type.name }}
					<span
						v-if="!type.active"
						class="ml-2 rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500"
						>неактивен</span
					>
				</span>
				<div class="flex items-center gap-x-1">
					<button
						type="button"
						class="cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-deep-teal disabled:pointer-events-none disabled:opacity-30"
						title="Выше"
						:disabled="index === 0"
						@click="move(index, -1)"
					>
						<ArrowDown fill="currentColor" :width="18" :height="18" class="rotate-180" />
					</button>
					<button
						type="button"
						class="cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-deep-teal disabled:pointer-events-none disabled:opacity-30"
						title="Ниже"
						:disabled="index === excursionTypes.length - 1"
						@click="move(index, 1)"
					>
						<ArrowDown fill="currentColor" :width="18" :height="18" />
					</button>
				</div>
				<ToggleSwitch
					:model-value="type.showOnHome"
					:disabled="!type.active"
					:title="
						type.active
							? 'Показывать на главной'
							: 'Неактивный тип не показывается на сайте'
					"
					@update:model-value="(v) => toggleShowOnHome(type, v)"
				/>
			</div>
		</div>
	</div>
</template>
