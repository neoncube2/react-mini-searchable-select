import React, { useState, useEffect, useReducer, useRef, useCallback, useMemo } from 'react';
import SearchableSelectNoDefaults from './searchable-select-no-defaults.jsx';
import DefaultArrowIcon from './default-arrow-icon.jsx';
import { defaultSearchFunc } from './utils';

// TODO: Testing on Safari, Firefox, Chrome, Edge, etc. (desktop and mobile for both versions)

// TODO: Everything works except for re-selecting the currently selected option on Firefox mobile

const SearchableSelect = React.memo((props) => {
	return (
		<SearchableSelectNoDefaults
			pleaseSelectMessage="Please select"
			noResultsMessage="No results"
			searchFunc={defaultSearchFunc}
			selectArrowIcon={<DefaultArrowIcon />}
			maxNumOptionsToShow={10}
			{...props}
		/>
	);
});

export default SearchableSelect;