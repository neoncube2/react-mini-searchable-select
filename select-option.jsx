import React, { useState, useEffect, useReducer, useRef, useCallback, useMemo } from 'react';

const SelectOption = React.memo((props) => {
	const {
		option,
		scrollToOptionIfSelected
	} = props;

	return (
		<option
			ref={optionElement => scrollToOptionIfSelected(optionElement, option.value)}
			value={option.value}
			onClick={event => alert('option clicked')}
		>
			{option.label}
		</option>
	);
});

export default SelectOption;