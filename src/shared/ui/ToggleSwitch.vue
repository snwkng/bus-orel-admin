<script setup lang="ts">
defineProps<{
	modelValue: boolean;
	disabled?: boolean;
	title?: string;
}>();

const emit = defineEmits<{
	(e: 'update:modelValue', value: boolean): void;
}>();
</script>
<template>
	<button
		type="button"
		role="switch"
		:aria-checked="modelValue"
		:disabled="disabled"
		:title="title"
		class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
		:class="[
			modelValue ? 'bg-deep-teal' : 'bg-slate-300',
			disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
		]"
		@click="emit('update:modelValue', !modelValue)"
	>
		<span
			class="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform"
			:class="modelValue ? 'translate-x-6' : 'translate-x-1'"
		/>
	</button>
</template>
