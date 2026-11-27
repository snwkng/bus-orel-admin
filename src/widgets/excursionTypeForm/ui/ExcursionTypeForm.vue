<script setup lang="ts">
import { BaseInput, BaseCheckbox, FormSection } from '@/shared/ui/forms';
import { computed, onMounted } from 'vue';
import { useExcursionTypeForm } from '@/widgets/excursionTypeForm/composables/useExcursionTypeForm';
import { useRoute, useRouter } from 'vue-router';
import { RouteNames } from '@/app/router/RouteNames.enum';
import { onBeforeUnmount, watch } from 'vue';
import { useUnsavedChangesStore } from '@/shared/lib/useUnsavedChanges';

const route = useRoute();
const router = useRouter();
const typeId = computed(() => (route?.params?.id as string) || '');

const { meta, isSubmitting, buttonTitle, loadExcursionType, handleSubmit } =
	useExcursionTypeForm(typeId.value);

const onSubmit = async () => {
	const success = await handleSubmit();
	if (success) {
		router.push({ name: RouteNames.ExcursionTypes });
	}
};

const unsavedChanges = useUnsavedChangesStore();
watch(
	() => meta.value.dirty,
	(dirty) => unsavedChanges.setDirty(dirty),
	{
		immediate: true
	}
);
onBeforeUnmount(() => unsavedChanges.setDirty(false));

onMounted(async () => {
	await loadExcursionType();
});
</script>
<template>
	<form class="form-container" @submit.prevent>
		<div
			class="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-white shadow-card"
		>
			<div class="form-container-content">
				<FormSection title="Тип экскурсии">
					<BaseInput
						name="name"
						type="text"
						label="Название типа"
						column
						required
						width="w-full"
					/>
					<div class="grid gap-4 sm:grid-cols-2">
						<BaseInput
							name="homeOrder"
							type="number"
							label="Порядок на главной странице"
							column
							width="w-full"
						/>
					</div>
					<BaseCheckbox
						name="showOnHome"
						label="Показывать на главной странице"
					/>
					<BaseCheckbox
						name="active"
						label="Тип активен (доступен для выбора и публичных фильтров)"
					/>
				</FormSection>
			</div>
			<div
				class="flex w-full shrink-0 items-center gap-x-2 border-t border-slate-100 px-6 py-4 md:px-12"
			>
				<button
					class="base-btn max-w-75 cursor-pointer"
					:class="{
						'pointer-events-none bg-deep-orange/70!':
							!meta.dirty || isSubmitting
					}"
					type="button"
					:disabled="!meta.dirty || isSubmitting"
					@click.stop.prevent="onSubmit"
				>
					{{ buttonTitle }}
				</button>
			</div>
		</div>
	</form>
</template>
