interface IExcursion {
	_id: string;
	name: string;
	type: string;
	description: string[];
	images: string[];
	duration: number;
	price: number;
	documentName: string[];
	excursionStartDates: string[];
	cities: string[];
	hotelName: string;
	hotelLink?: string | undefined;
	thePriceIncludes: string[];
	additionallyPaid: string[];
}

export type CreateExcursionDto = Omit<IExcursion, '_id'>;
export type EditExcursionDto = Omit<IExcursion, ''>;
