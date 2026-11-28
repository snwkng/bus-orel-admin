import { readonly } from 'vue';
import { useLocalStorage } from '@vueuse/core';

const isExpanded = useLocalStorage('isExpanded', false);

export const useExpanded = () => {
	const changeExpanded = (val: boolean) => {
		isExpanded.value = val;
	};

	return {
		isExpanded: readonly(isExpanded), // Компоненты только читают список
		changeExpanded
	};
};
