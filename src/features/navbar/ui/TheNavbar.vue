<script setup lang="ts">
import { markRaw, ref, type Component } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
	SeaIcon,
	ExcursionIcon,
	BusIcon,
	ContentIcon,
	HomeIcon,
	ArrowDown,
	DictionaryIcon
} from '@/shared/ui/icons';
import { RouteNames } from '@/app/router/RouteNames.enum';
import { useExpanded } from '@/shared/lib/useExpanded';
import logoBlack from '@/app/assets/icons/logo_black.svg';

const { isExpanded, changeExpanded } = useExpanded();

const route = useRoute();

interface NavChild {
	name: RouteNames;
	title: string;
	iconComponent: Component;
}

interface NavGroup {
	title: string;
	iconComponent: Component;
	children: NavChild[];
}

type NavItem = NavChild | NavGroup;

const routes = ref<NavItem[]>([
	{
		name: RouteNames.Hotels,
		title: 'Автобусом к морю',
		iconComponent: markRaw(SeaIcon)
	},
	{
		name: RouteNames.Excursions,
		title: 'Экскурсии',
		iconComponent: markRaw(ExcursionIcon)
	},
	{
		name: RouteNames.BusRent,
		title: 'Аренда автобусов',
		iconComponent: markRaw(BusIcon)
	},
	{
		title: 'Справочники',
		iconComponent: markRaw(DictionaryIcon),
		children: [
			{
				name: RouteNames.ExcursionTypes,
				title: 'Типы экскурсий',
				iconComponent: markRaw(ExcursionIcon)
			}
		]
	},
	{
		title: 'Управление контентом',
		iconComponent: markRaw(ContentIcon),
		children: [
			{
				name: RouteNames.ContentHome,
				title: 'Главная',
				iconComponent: markRaw(HomeIcon)
			}
		]
	}
]);

const isGroup = (item: NavItem): item is NavGroup => 'children' in item;

const isGroupActive = (group: NavGroup) =>
	group.children.some((child) => route.name === child.name);

// группа с активным разделом открыта по умолчанию
const openGroups = ref<string[]>(
	routes.value
		.filter(isGroup)
		.filter(isGroupActive)
		.map((group) => group.title)
);

const toggleGroup = (group: NavGroup) => {
	// в свёрнутом сайдбаре подразделы не видны — сначала разворачиваем его
	if (!isExpanded.value) {
		changeExpanded(true);
		if (!openGroups.value.includes(group.title)) {
			openGroups.value = [...openGroups.value, group.title];
		}
		return;
	}
	openGroups.value = openGroups.value.includes(group.title)
		? openGroups.value.filter((title) => title !== group.title)
		: [...openGroups.value, group.title];
};
</script>
<template>
	<aside
		class="flex h-screen shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white transition-all"
		:class="isExpanded ? 'w-62.5' : 'w-15'"
	>
		<div class="flex items-center justify-center border-b border-slate-100">
			<RouterLink
				class="header-height flex flex-row items-center justify-center"
				to="/"
			>
				<img
					class="h-8 w-auto max-w-full object-contain px-1 dark:invert"
					:src="logoBlack"
					alt="logo"
				/>
			</RouterLink>
		</div>
		<div class="relative h-full">
			<nav
				:class="[
					'flex flex-col gap-1 transition-all base-py items-stretch px-3',
					{ 'px-2': !isExpanded }
				]"
			>
				<template v-for="value in routes" :key="value.title">
					<button
						v-if="isGroup(value)"
						type="button"
						:class="[
							'link w-full cursor-pointer',
							{ 'link-active': isGroupActive(value) },
							{ 'justify-center px-1!': !isExpanded }
						]"
						:title="value.title"
						@click="toggleGroup(value)"
					>
						<component
							:is="value.iconComponent"
							:fill="'currentColor'"
							:width="22"
							:height="22"
							class="shrink-0"
						/>
						<span
							class="min-w-0 flex-1 truncate text-left transition-all"
							:class="{ hidden: !isExpanded }"
							>{{ value.title }}</span
						>
						<ArrowDown
							v-if="isExpanded"
							:fill="'currentColor'"
							:width="16"
							:height="16"
							class="ml-auto shrink-0 transition-transform"
							:class="{ 'rotate-180': openGroups.includes(value.title) }"
						/>
					</button>
					<RouterLink
						v-else
						:class="[
							'link w-full',
							{ 'link-active': route.name === value.name },
							{ 'justify-center px-1!': !isExpanded }
						]"
						:to="{ name: value.name }"
						:title="value.title"
					>
						<component
							:is="value.iconComponent"
							:fill="'currentColor'"
							:width="22"
							:height="22"
							class="shrink-0"
						/>
						<span
							class="min-w-0 flex-1 truncate text-left transition-all"
							:class="{ hidden: !isExpanded }"
							>{{ value.title }}</span
						>
					</RouterLink>
					<div
						v-if="isGroup(value) && isExpanded && openGroups.includes(value.title)"
						class="flex flex-col gap-1 pl-3"
					>
						<RouterLink
							v-for="child in value.children"
							:key="child.name"
							:class="[
								'link w-full',
								{ 'link-active': route.name === child.name }
							]"
							:to="{ name: child.name }"
							:title="child.title"
						>
							<component
								:is="child.iconComponent"
								:fill="'currentColor'"
								:width="18"
								:height="18"
								class="shrink-0"
							/>
							<span class="min-w-0 flex-1 truncate text-left transition-all">{{ child.title }}</span>
						</RouterLink>
					</div>
				</template>
			</nav>
		</div>
	</aside>
</template>
