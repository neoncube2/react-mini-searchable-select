import React, { useState, useEffect, useReducer, useRef, useCallback, useMemo } from 'react';

const BackwardsCompatibleSelect = React.memo((props) => {
	const {
		id,
		value,
		onChange,
		options,
		required,
		pleaseSelectMessage,
		noResultsMessage,
		containerProps,
		selectProps
	} = props;

	const selectOnChange = useCallback(event => {
		const selectedValue = event.target.value;

		if (selectedValue === '')
			onChange(null);

		const matchingOption = options.find(option => (option.value + '') === selectedValue);

		onChange(matchingOption?.value);
	}, [options, onChange]);

	// TODO: How much bulk would using classNames add? (And does it save anything for a project that's already using it?) One advantage is that one could directly pass a classname object to <ReactMiniSearcahbleSelect> (?)
	return (
		<div
			{...containerProps}
			className={'react-mini-searchable-select ' + (containerProps?.className ?? '')}
		>
			<select
				id={id}
				className="backwards-compatible"
				value={value}
				onChange={selectOnChange}
				required={required}
				{...selectProps}
			>
				{
					options.length === 0 ?
						<option value="">{noResultsMessage}</option>
						:
						value === '' ?
							<option value="">{pleaseSelectMessage}</option>
							:
							null
				}
				{
					options.map(option => {
						return (
							<option
								key={option.value}
								value={option.value}
							>
								{option.label}
							</option>
						);
					})
				}
			</select>
		</div>
	);
});

export default BackwardsCompatibleSelect;