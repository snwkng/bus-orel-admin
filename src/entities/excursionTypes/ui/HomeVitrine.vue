<script setup lang="ts">
import { nextTick, onMounted, ref, useTemplateRef } from 'vue';
import { storeToRefs } from 'pinia';
import {
	Check,
	ChevronDown,
	ChevronUp,
	GripVertical,
	LoaderCircle
} from '@lucide/vue';
import { useTimeoutFn } from '@vueuse/core';
import { moveArrayElement, useSortable } from '@vueuse/integrations/useSortable';
import { useExcursionTypesStore } from '../model';
import type { IExcursionType } from '../model/types';
import ToggleSwitch from '@/shared/ui/ToggleSwitch.vue';
import { useToast } from '@/shared/lib/useToasts';

const store = useExcursionTypesStore();
const { excursionTypes } = storeToRefs(store);
const { show } = useToast();

const loading = ref(true);
const saving = ref(false);
const showSaved = ref(false);
const savedTimer = useTimeoutFn(() => {
	showSaved.value = false;
}, 2000);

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
	saving.value = true;
	showSaved.value = false;
	savedTimer.stop();
	try {
		await Promise.all(
			changed.map((type) =>
				store.editExcursionType({ _id: type._id, homeOrder: type.homeOrder })
			)
		);
		showSaved.value = true;
		savedTimer.start();
	} catch {
		show('Не удалось сохранить порядок', 'error');
		await loadTypes();
	} finally {
		saving.value = false;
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

const listRef = useTemplateRef('list');

useSortable(listRef, excursionTypes, {
	animation: 200,
	ghostClass: 'opacity-40',
	filter: 'button',
	preventOnFilter: false,
	watchElement: true,
	onUpdate: async (e) => {
		if (e.oldIndex === undefined || e.newIndex === undefined) return;
		moveArrayElement(excursionTypes, e.oldIndex, e.newIndex, e);
		await nextTick();
		await applyOrder();
	}
});
</script>
<template>
	<div
		class="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-white shadow-card"
	>
		<div
			class="flex h-9 items-center justify-end border-b border-slate-100 px-4"
		>
			<span
				v-if="saving"
				class="flex items-center gap-x-1.5 text-xs text-slate-400"
			>
				<LoaderCircle :size="14" class="animate-spin" />
				Сохранение порядка…
			</span>
			<span
				v-else-if="showSaved"
				class="flex items-center gap-x-1.5 text-xs text-emerald-600"
			>
				<Check :size="14" />
				Порядок сохранён
			</span>
		</div>
		<div class="h-full w-full overflow-auto">
			<div v-if="loading" class="px-4 py-12 text-center text-sm text-slate-400">
				Загрузка…
			</div>
			<div
				v-else-if="!excursionTypes.length"
				class="px-4 py-12 text-center text-sm text-slate-400"
			>
				Типы экскурсий не созданы. Сначала добавьте их в разделе «Справочники →
				Типы экскурсий».
			</div>
			<div v-else ref="list">
				<div
					v-for="(type, index) in excursionTypes"
					:key="type._id"
					class="group flex cursor-grab items-center gap-x-3 border-b border-slate-100 px-4 py-3 transition-colors select-none hover:bg-slate-50 active:cursor-grabbing"
				>
					<GripVertical
						:size="18"
						class="shrink-0 text-slate-300 transition-colors group-hover:text-slate-400"
					/>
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
							class="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-deep-teal disabled:pointer-events-none disabled:opacity-30"
							title="Выше"
							:disabled="index === 0"
							@click="move(index, -1)"
						>
							<ChevronUp :size="22" />
						</button>
						<button
							type="button"
							class="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-deep-teal disabled:pointer-events-none disabled:opacity-30"
							title="Ниже"
							:disabled="index === excursionTypes.length - 1"
							@click="move(index, 1)"
						>
							<ChevronDown :size="22" />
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
	</div>
</template>
