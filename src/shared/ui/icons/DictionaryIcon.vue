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
		<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
		<path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
	</svg>
</template>
