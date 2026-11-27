<script setup lang="ts">
export interface Props {
	fill?: string;
	width?: number;
	height?: number;
}

const props = withDefaults(defineProps<Props>(), {
	fill: '#020202',
	width: 32,
	height: 32
});
</script>
<template>
	<svg
		viewBox="0 0 24 24"
		xmlns="http://www.w3.org/2000/svg"
		fill="none"
		:stroke="props.fill"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		:width="props.width"
		:height="props.height"
	>
		<path d="M3 10.5 12 3l9 7.5" />
		<path d="M5 9.5V21h14V9.5" />
		<path d="M9 21v-6h6v6" />
	</svg>
</template>
