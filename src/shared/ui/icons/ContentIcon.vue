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
		<line x1="3" y1="6" x2="13" y2="6" />
		<line x1="19" y1="6" x2="21" y2="6" />
		<circle cx="16" cy="6" r="2" />
		<line x1="3" y1="12" x2="7" y2="12" />
		<line x1="13" y1="12" x2="21" y2="12" />
		<circle cx="10" cy="12" r="2" />
		<line x1="3" y1="18" x2="15" y2="18" />
		<line x1="21" y1="18" x2="21" y2="18" />
		<circle cx="18" cy="18" r="2" />
	</svg>
</template>
