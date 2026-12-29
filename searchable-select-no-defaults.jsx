import React, { useState, useEffect, useReducer, useRef, useCallback, useMemo } from 'react';
import Option from './option.jsx';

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
		maxNumOptionsToShow = 10,
		searchFunc,
		containerProps,
		inputProps,
		selectProps,
		iconProps
	} = props;

	const [searchText, setSearchText] = useState('');
	const [shouldShowSelect, setShouldShowSelect] = useState(false);

	const inputRef = useRef();
	const selectRef = useRef();

	const selectedOption = useMemo(() => {
		return options.find(option => option.value == value);
	}, [options, value]);

	const visibleOptions = useMemo(() => {
		return searchFunc(options, searchText);
	}, [searchText, options, searchFunc]);

	const displaySelectedOption = useMemo(() => {
		if (visibleOptions.includes(selectedOption))
			return selectedOption;

		return visibleOptions[0];
	}, [selectedOption, visibleOptions]);

	const displaySelectedValueIndex = useMemo(() => {
		return visibleOptions.findIndex(visibleOption => visibleOption === displaySelectedOption);
	}, [visibleOptions, displaySelectedOption]);

	// TODO: Everything works except for re-selecting the currently selected option on Firefox mobile

	const onInputKeyDown = useCallback(event => {
		if (!shouldShowSelect) {
			if (event.key === 'ArrowDown')
				setShouldShowSelect(true);

			return;
		}

		const direction = event.key === 'ArrowUp' ?
			-1
			:
			event.key === 'ArrowDown' ?
				1
				:
				0;

		if (direction === 0)
			return;

		event.preventDefault();

		if (visibleOptions.length === 0)
			return;

		const newIndex = Math.max(0, Math.min(displaySelectedValueIndex + direction, visibleOptions.length - 1));

		onChange(visibleOptions[newIndex].value);
	}, [displaySelectedValueIndex, visibleOptions, onChange, shouldShowSelect, setShouldShowSelect]);

	const onSelectKeyDown = useCallback(event => {
		if (event.key === 'ArrowUp' || event.key === 'ArrowDown')
			return;

		const newEvent = new KeyboardEvent('keydown', event.nativeEvent);

		inputRef.current.focus();
		inputRef.current.dispatchEvent(newEvent);

		setShouldShowSelect(true);
	}, [setShouldShowSelect]);

	const scrollToOptionIfSelected = useCallback((optionElement, optionValue) => {
		if (optionValue !== value)
			return;

		try {
			// scrollIntoViewIfNeeded() isn't currently supported on Firefox
			optionElement?.scrollIntoViewIfNeeded();
		} catch {
			optionElement?.scrollIntoView({
				behavior: 'instant',
				block: 'nearest'
			});
		}
	}, [value]);

	const fireOnChange = useCallback(event => {
		const selectedValue = event.target.value;

		if (selectedValue === '') {
			setSearchText('');

			return;
		}

		const matchingOption = options.find(option => (option.value + '') === selectedValue);

		onChange(matchingOption?.value);
	}, [options, onChange]);

	// TODO: Does "onChange" fire when Chrome auto-fills a form?
	const selectOnChange = useCallback(event => {
		fireOnChange(event);

		// event.preventDefault();

		setSearchText('');

		setShouldShowSelect(false);

		inputRef.current.focus();
	}, [setShouldShowSelect, setSearchText, fireOnChange]);

	const setCurrentlySelectedValueAndCloseDropdown = useCallback(event => {
		if (event.relatedTarget === selectRef.current)
			return;

		setShouldShowSelect(false);
	}, [setShouldShowSelect]);

	const onInputChange = useCallback(event => {
		setSearchText(event.target.value);

		setShouldShowSelect(true);
	}, [setSearchText, setShouldShowSelect]);

	const onInputClick = useCallback(event => {
		setShouldShowSelect(true);
	}, [setShouldShowSelect]);

	useEffect(() => {
		if (shouldShowSelect)
			return;

		setSearchText('');

		const selectedValue = selectedOption?.value;

		// TODO: What if there are no options given? (Also for backwards-compatible select
		if (selectedValue == null || displaySelectedOption == null || selectedValue === displaySelectedOption.value)
			return;

		onChange(displaySelectedOption.value);
	}, [shouldShowSelect, selectedOption, displaySelectedOption, onChange, setSearchText]);

	return (
		<div
			{...containerProps}
			className={'react-mini-searchable-select ' + (shouldShowSelect ? 'open' : 'closed') + ' ' + (containerProps?.className ?? '')}
		>
			<div className="input-and-icon">
				<input
					ref={inputRef}
					id={id}
					type="text"
					value={searchText}
					onChange={onInputChange}
					onKeyDown={onInputKeyDown}
					placeholder={selectedOption?.label ?? pleaseSelectMessage}
					onBlur={setCurrentlySelectedValueAndCloseDropdown}
					onClick={onInputClick}
					required={required}
					autoComplete="off"
					{...inputProps}
				/>

				<div
					className={'icon ' + (iconProps?.className ?? '')}
					{...iconProps}
				>
					{
						selectArrowIcon
					}
				</div>
			</div>

			<select
				ref={selectRef}
				size={Math.max(Math.min(visibleOptions.length, maxNumOptionsToShow), 2)}
				onKeyDown={onSelectKeyDown}
				// TODO: Can't pass '' to a <select>?
				value={displaySelectedOption?.value}
				onChange={selectOnChange}
				tabIndex="-1"
				{...selectProps}

			//  onInput seems to functionally be the same as on onChange
			//  onInput={selectOnChange}

			//  Calling event.preventDefault() in onTouchEnd would disable the select popup on Firefox Mobile,
			//  but Firefox mobile doesn't fire onClick for <option> elements, so then we have no way of detecting which option was clicked on.
			//  We therefore fall back to a normal <select> on Firefox Mobile
			//  onTouchEnd={event => event.preventDefault()}
			>
				{
					visibleOptions.length === 0 &&
					<option value="">{noResultsMessage}</option>
				}

				{
					visibleOptions.map(option => {
						return (
							<Option
								key={option.value}
								option={option}
								scrollToOptionIfSelected={scrollToOptionIfSelected}
							/>
						)
					})
				}
			</select>
		</div>
	);
});

export default SearchableSelectNoDefaults;