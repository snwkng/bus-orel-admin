<script setup lang="ts">
import HomeVitrine from '@/entities/excursionTypes/ui/HomeVitrine.vue';
</script>
<template>
	<div class="flex h-full flex-col">
		<div class="mb-4 flex flex-col gap-y-1">
			<p class="text-sm text-slate-500">
				Выберите типы экскурсий, которые показываются на главной странице сайта,
				и задайте их порядок (стрелками или перетаскиванием).
			</p>
		</div>

		<HomeVitrine />
	</div>
</template>
