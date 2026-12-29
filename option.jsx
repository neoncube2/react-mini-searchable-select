import React, { useState, useEffect, useReducer, useRef, useCallback, useMemo } from 'react';

const ReactMiniSearchableSelect = React.memo((props) => {
	const {
		option,
		scrollToOptionIfSelected
	} = props;

	return (
		<option
			ref={optionElement => scrollToOptionIfSelected(optionElement, option.value)}
			value={option.value}
		>
			{option.label}
		</option>
	);
});

export default ReactMiniSearchableSelect;