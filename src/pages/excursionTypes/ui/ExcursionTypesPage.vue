<script setup lang="ts">
import { RouteNames } from '@/app/router/RouteNames.enum';
import ExcursionTypesTable from '@/entities/excursionTypes';
</script>
<template>
	<div class="flex h-full flex-col">
		<div class="mb-4 flex flex-col gap-y-1">
			<div class="flex items-center" title="Добавить тип экскурсии">
				<router-link
					class="base-btn font-semibold"
					:to="{ name: RouteNames.CreateExcursionType }"
					>Добавить тип</router-link
				>
			</div>
		</div>

		<ExcursionTypesTable />
	</div>
</template>
