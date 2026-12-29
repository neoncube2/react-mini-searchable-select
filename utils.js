export function defaultSearchFunc(options, searchText) {
	const lowercaseSearchText = searchText.trim().toLocaleLowerCase();

	return options.filter(option => option.label.toLocaleLowerCase().includes(lowercaseSearchText));
}