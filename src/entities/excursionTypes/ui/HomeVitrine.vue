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
import type { IAdminExcursionType } from '../model/types';
import ToggleSwitch from '@/shared/ui/ToggleSwitch.vue';
import { useToast } from '@/shared/lib/useToasts';
import { pluralize } from '@/shared/lib/pluralize';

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

const toggleShowOnHome = async (
	item: IAdminExcursionType,
	value: boolean
) => {
	const prev = item.showOnHome;
	item.showOnHome = value;
	try {
		await store.editExcursionType({ _id: item._id, showOnHome: value });
	} catch {
		item.showOnHome = prev;
		show('Не удалось обновить тип', 'error');
	}
};

// порядок сохраняется одним запросом: homeOrder = позиция строки
const applyOrder = async () => {
	const isChanged = excursionTypes.value.some(
		(type, index) => type.homeOrder !== index
	);
	if (!isChanged) return;
	saving.value = true;
	showSaved.value = false;
	savedTimer.stop();
	try {
		await store.reorderExcursionTypes(
			excursionTypes.value.map((type) => type._id)
		);
		excursionTypes.value.forEach((type, index) => {
			type.homeOrder = index;
		});
		showSaved.value = true;
		savedTimer.start();
	} catch {
		show('Не удалось сохранить порядок', 'error');
		await loadTypes();
	} finally {
		saving.value = false;
	}
};

// плавная перестановка строк по клику на стрелки (View Transitions API);
// колбэк startViewTransition отложенный — ждём updateCallbackDone до сохранения
const withViewTransition = async (update: () => void): Promise<void> => {
	const startViewTransition = (
		document as Document & {
			startViewTransition?: (callback: () => Promise<void>) => {
				updateCallbackDone: Promise<void>;
			};
		}
	).startViewTransition;
	if (!startViewTransition) {
		update();
		return;
	}
	const transition = startViewTransition.call(document, async () => {
		update();
		await nextTick();
	});
	await transition.updateCallbackDone;
};

const move = async (index: number, direction: -1 | 1) => {
	const target = index + direction;
	if (target < 0 || target >= excursionTypes.value.length) return;
	await withViewTransition(() => {
		const arr = [...excursionTypes.value];
		[arr[index], arr[target]] = [arr[target], arr[index]];
		excursionTypes.value = arr;
	});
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
					:style="{ viewTransitionName: `vitrine-${type._id}` }"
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
					<span
						v-if="
							type.showOnHome && type.active && !type.upcomingExcursionsCount
						"
						class="shrink-0 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-700"
						title="Тип включён для главной, но на сайте не показывается: нет экскурсий с будущими датами"
						>не выводится</span
					>
					<span class="shrink-0 text-xs whitespace-nowrap text-slate-400">
						{{ type.excursionsCount }}
						{{
							pluralize(type.excursionsCount, [
								'экскурсия',
								'экскурсии',
								'экскурсий'
							])
						}}<template v-if="type.excursionsCount > 0">
							· {{ type.upcomingExcursionsCount }}
							{{
								pluralize(type.upcomingExcursionsCount, [
									'актуальная',
									'актуальные',
									'актуальных'
								])
							}}</template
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
