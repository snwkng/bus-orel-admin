<script setup lang="ts">
defineOptions({
	inheritAttrs: false // Отключаем автоматическую передачу атрибутов
});

import { computed, nextTick, ref, toRef, useTemplateRef } from 'vue';

import { onClickOutside } from '@vueuse/core';
import { ChevronDown } from '@lucide/vue';
import { useField } from 'vee-validate';
import type { SelectItem } from '@/shared/api/types';

export interface Props {
	name: string;
	list?: SelectItem[];
	label?: string;
	column?: boolean;
	multiple?: boolean;
	required?: boolean;
	allowCreate?: boolean;
	width?: 'w-sm' | 'w-md' | 'w-lg' | 'w-2xl' | 'w-3xl' | 'w-4xl' | 'w-full'
}

const props = withDefaults(defineProps<Props>(), {
	list: () => [],
	allowCreate: true,
	width: 'w-lg'
});

const name = toRef(props, 'name');

const { value, errorMessage, meta, handleChange, validate } = useField<string | string[]>(
	name
);

const searchSelectRef = useTemplateRef('searchSelect')
const rootRef = useTemplateRef('root')

const showSelect = ref(false);
const inputValue = ref('');
const activeIndex = ref(-1);

const searchableList = computed(() => {
	return props.list.filter((listItem: SelectItem) => {
		// Проверяем, нет ли уже этого элемента в выбранных
		const isSelected = currentValues.value.includes(listItem?.name ?? '');

		if (inputValue.value) {
			return (
				!isSelected &&
				listItem.name?.toLowerCase().includes(inputValue.value.toLowerCase())
			);
		}
		return !isSelected;
	});
});

const toggle = () => {
	showSelect.value = !showSelect.value;
	activeIndex.value = -1;
	if (showSelect.value) {
		nextTick(() => {
			searchSelectRef.value?.focus()
		})
	}
};

const close = async () => {
	if (!showSelect.value) return
	await validate()
	inputValue.value = '';
	activeIndex.value = -1;
	showSelect.value = false;
};

const currentValues = computed(() => {
	if (!value.value) return [];
	return Array.isArray(value.value) ? value.value : [value.value];
});

const addToSelected = (item: SelectItem) => {
	if (props.multiple) {
		const newValue = [...currentValues.value, item.name];
		handleChange(newValue);
	} else {
		handleChange(item.name);
		close();
	}
};

const removeValue = (index: number) => {
    if (props.multiple) {
        const newValue = [...currentValues.value];
        newValue.splice(index, 1);
        handleChange(newValue);
    } else {
        handleChange(undefined);
    }
};

const add = () => {
	if (inputValue.value) {
		if (props.multiple) {
			const newValue = [...currentValues.value, inputValue.value]
			handleChange(newValue);
		} else {
			handleChange(inputValue.value);
		}
		inputValue.value = '';
	}
};

const onSearchKeydown = (event: KeyboardEvent) => {
	if (event.key === 'ArrowDown') {
		event.preventDefault();
		activeIndex.value = Math.min(activeIndex.value + 1, searchableList.value.length - 1);
	} else if (event.key === 'ArrowUp') {
		event.preventDefault();
		activeIndex.value = Math.max(activeIndex.value - 1, 0);
	} else if (event.key === 'Escape') {
		event.preventDefault();
		close();
	}
};

const onSearchEnter = () => {
	const highlighted = activeIndex.value >= 0 ? searchableList.value[activeIndex.value] : undefined;
	if (highlighted) {
		addToSelected(highlighted);
	} else if (props.allowCreate) {
		add();
	}
};

onClickOutside(rootRef, () => {
	close();
});

</script>
<template>
	<div>
		<div :class="['flex w-full gap-x-5 gap-y-1', { 'flex-col': column }, width]">
			<label class="the-label" v-if="label" :for="name">
				{{ label }}
				<span class="text-red-600" v-if="required">*</span>
			</label>
			<div
				ref="root"
				:id="name"
				class="relative flex cursor-pointer items-center justify-between border rounded-md border-gray-300 bg-white shadow-sm focus:border-deep-teal focus:ring focus:ring-deep-teal/20 transition-all"
				:class="[
					{
						'border-red-500': ((meta.touched && !meta.valid) || errorMessage),
						'border-deep-teal ring ring-deep-teal/20 rounded-t-md rounded-b-none': showSelect
					},
				]"
			>
				<div
					class="flex min-h-10.5 w-full flex-wrap gap-2 px-3 py-2"
					@click="toggle"
				>
					<template v-if="currentValues.length">
						<div
							v-for="(val, idx) in currentValues"
							:key="idx"
							@click.stop="removeValue(idx)"
							class="rounded-lg border border-gray-200 bg-slate-100 px-2 py-1"
						>
							{{ val }}
						</div>
					</template>
				</div>
				<div
					class="absolute left-0 top-[calc(100%+2px)] z-10 w-full rounded-b-lg bg-white shadow-material-1"
					v-if="showSelect"
				>
					<div class="pb-2 pt-5">
						<div class="relative">
							<div class="px-2">
								<input
									ref="searchSelect"
									class="the-input w-full"
									name="searchSelect"
									placeholder="Поиск"
									v-model="inputValue"
									@keydown="onSearchKeydown"
									@keydown.enter.prevent.stop="onSearchEnter"
								/>
							</div>
							<button
								v-if="!searchableList.length && allowCreate"
								type="button"
								class="base-btn absolute right-0 top-0 z-10 mx-2 h-10.5 shadow-lg"
								@click.stop="add"
							>
								Добавить
							</button>
						</div>
						<div
							class="mt-2 max-h-52 overflow-y-auto"
							v-if="searchableList.length"
						>
							<div
								v-for="(item, idx) in searchableList"
								:key="item.id"
								class="p-2 hover:bg-slate-50"
								:class="{ 'bg-slate-100': idx === activeIndex }"
								@click.stop="addToSelected(item)"
							>
								<span>{{ item.name }}</span>
							</div>
						</div>
					</div>
				</div>
				<ChevronDown
					class="transition-all w-8 stroke-slate-500"
					:class="{ 'rotate-180': showSelect }"
					@click="toggle"
				/>
			</div>
			<span
			:name="name"
			class="text-red-600 text-sm"
			v-show="((meta.touched && !meta.valid) || errorMessage)"
		>
			{{ errorMessage }}
		</span>
		</div>
	</div>
</template>
