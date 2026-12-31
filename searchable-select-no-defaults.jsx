import React, { useState, useEffect, useReducer, useRef, useCallback, useMemo } from 'react';
import BackwardsCompatibleSelect from './backwards-compatible-select.jsx';
// TODO: "NormalSearchableSelect", "DefaultSearchableSelect" (kind of confusing with "SearchableSelectNoDefaults")
import MainSearchableSelect from './main-searchable-select.jsx';

// TODO: What if options changes and the currently selected option disappears? (Will currently just go to "Please select?")

const useBackwardsCompatibleSelect = needsFallback();

function needsFallback() {
	try {
		// From https://stackoverflow.com/a/36673184/132540
		// TODO: How far back does this support? (Might not matter, since older browsers wouldn't support stylable dropdowns, anyway. Do older browsers support CSS.supports() checks? Might need a try/catch,
		const isTouchscreenDevice = ('ontouchstart' in document.documentElement);

		const supportsStylableDropdowns = CSS.supports('appearance: base-select');

		alert(isTouchscreenDevice);
		alert(supportsStylableDropdowns);

		return !supportsStylableDropdowns && isTouchscreenDevice;
	} catch (e) {
		return true;
	}
}
const SearchableSelectNoDefaults = React.memo((props) => {
	const {
		id,
		value,
		onChange,
		options,
		required,
		pleaseSelectMessage,
		noResultsMessage,
		selectArrowIcon,
		maxNumOptionsToShow,
		searchFunc,
		containerProps,
		inputProps,
		selectProps,
		iconProps
	} = props;

	return useBackwardsCompatibleSelect ?
		<BackwardsCompatibleSelect
			id={id}
			value={value}
			onChange={onChange}
			options={options}
			required={required}
			pleaseSelectMessage={pleaseSelectMessage}
			noResultsMessage={noResultsMessage}
			containerProps={containerProps}
			selectProps={selectProps}
		/>
		:
		<MainSearchableSelect
			id={id}
			value={value}
			onChange={onChange}
			options={options}
			required={required}
			pleaseSelectMessage={pleaseSelectMessage}
			noResultsMessage={noResultsMessage}
			selectArrowIcon={selectArrowIcon}
			maxNumOptionsToShow={maxNumOptionsToShow}
			searchFunc={searchFunc}
			containerProps={containerProps}
			inputProps={inputProps}
			selectProps={selectProps}
			iconProps={iconProps}
		/>
});

export default SearchableSelectNoDefaults;