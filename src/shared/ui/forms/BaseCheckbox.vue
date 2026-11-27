<script setup lang="ts">
defineOptions({
	inheritAttrs: false
});

import { useField } from 'vee-validate';
import { toRef } from 'vue';

export interface Props {
	name: string;
	label?: string;
}

const props = defineProps<Props>();

const name = toRef(props, 'name');

const { value, errorMessage, handleChange } = useField<boolean>(name);
</script>
<template>
	<div>
		<div class="flex items-center gap-x-2">
			<input
				:id="name"
				:name="name"
				type="checkbox"
				:checked="!!value"
				class="h-4 w-4 cursor-pointer rounded border-gray-300 text-deep-orange focus:ring-deep-orange/30"
				@change="
					handleChange(($event.target as HTMLInputElement).checked)
				"
			/>
			<label v-if="label" :for="name" class="cursor-pointer text-sm text-slate-700">
				{{ label }}
			</label>
		</div>
		<span
			:name="name"
			class="text-sm text-red-600"
			v-show="errorMessage"
		>
			{{ errorMessage }}
		</span>
	</div>
</template>
