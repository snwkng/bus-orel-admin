import type { CreateExcursionTypeDto } from '@/entities/excursionTypes/model/types';
import { useExcursionTypesStore } from '@/entities/excursionTypes/model';
import { useForm } from 'vee-validate';
import { onInvalidSubmit } from '@/shared/lib/useInvalidSubmits';
import * as yup from 'yup';
import { computed } from 'vue';
import type { ApiError } from '@/shared/api/types';
import { useToast } from '@/shared/lib/useToasts';

const schema = yup.object({
	name: yup
		.string()
		.required('Укажите название типа')
		.defined()
		.typeError('Поле должно быть текстовым'),
	homeOrder: yup
		.number()
		.min(0, 'Порядок не может быть отрицательным')
		.defined()
		.transform((value, originalValue) => (originalValue === '' ? 0 : +value))
		.typeError('Поле должно быть числом'),
	showOnHome: yup.boolean().defined(),
	active: yup.boolean().defined()
});

const { show } = useToast();

export function useExcursionTypeForm(typeId?: string) {
	const { validate, values, errors, resetForm, meta, isSubmitting } =
		useForm<CreateExcursionTypeDto>({
			validationSchema: schema,
			initialValues: {
				name: '',
				homeOrder: 0,
				showOnHome: false,
				active: true
			},
			validateOnMount: false
		});

	const { createExcursionType, editExcursionType, getExcursionType } =
		useExcursionTypesStore();

	const buttonTitle = computed(() => (typeId ? 'Сохранить' : 'Создать тип'));

	const loadExcursionType = async () => {
		if (typeId) {
			const res = await getExcursionType(typeId);
			resetForm({
				values: res
			});
		}
	};

	const saveExcursionType = async () => {
		if (typeId) {
			const res = await editExcursionType({
				...schema.cast(values),
				_id: typeId
			});
			resetForm({
				values: res
			});
			show('Тип экскурсии сохранён', 'success');
		} else {
			await createExcursionType(schema.cast(values));
			show('Тип экскурсии создан', 'success');
		}
	};

	const handleSubmit = async () => {
		const result = await validate();
		if (!result.valid) {
			return onInvalidSubmit(errors.value);
		}
		try {
			await saveExcursionType();
			return true;
		} catch (err: unknown) {
			if (Array.isArray((err as ApiError)?.data)) {
				(err as ApiError)?.data?.forEach((message: string) => {
					show(message, 'error');
				});
			}
		}
	};

	return {
		meta,
		isSubmitting,
		buttonTitle,
		loadExcursionType,
		handleSubmit,
		values
	};
}
