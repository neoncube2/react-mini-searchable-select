import React, { useState, useEffect, useReducer, useRef, useCallback, useMemo } from 'react';
import classNames from 'classnames';

function useBool(startingValue = false) {
	const [setting, setSetting] = useState(startingValue);

	const makeSettingTrue = useCallback(() => {
		setSetting(true);
	}, [setSetting]);

	const makeSettingFalse = useCallback(() => {
		setSetting(false);
	}, [setSetting]);

	return [setting, makeSettingTrue, makeSettingFalse, setSetting];
}

const ReactMiniSearchableSelect = React.memo((props) => {
	const {
		value,
		onChange,
		options,
		noResultsText,
		dropdownArrowIcon
	} = props;

	const [shouldShowSelect, showSelect, hideSelect] = useBool(false);
	const [searchText, setSearchText] = useState('');

	const inputRef = useRef();
	const selectRef = useRef();

	const selectedOption = useMemo(() => {
		return options.find(option => option.value == value);
	}, [options, value]);

	const visibleOptions = useMemo(() => {
		const lowercaseSearchText = searchText.trim().toLocaleLowerCase();

		return options.filter(option => option.label.toLocaleLowerCase().startsWith(lowercaseSearchText));
	}, [searchText, options]);

	const displaySelectedOption = useMemo(() => {
		if (visibleOptions.includes(selectedOption))
			return selectedOption;

		return visibleOptions[0];
	}, [selectedOption, visibleOptions]);

	const displaySelectedValueIndex = useMemo(() => {
		return options.findIndex(option => option === displaySelectedOption);
	}, [options, displaySelectedOption]);

	// Everything works except for re-selecting the currently selected option on Firefox mobile

	const onInputKeyDown = useCallback(event => {
		console.log('onInputKeyDown');

		if (!shouldShowSelect) {
			if (event.key === 'ArrowDown')
				showSelect();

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

		const newIndex = displaySelectedValueIndex + direction;

		const newWraparoundIndex = newIndex < 0 ?
			options.length - 1
			:
			newIndex >= options.length ?
				0
				:
				newIndex;

		onChange(options[newWraparoundIndex].value);
	}, [displaySelectedValueIndex, options, onChange, shouldShowSelect, showSelect]);

	const onSelectKeyDown = useCallback(event => {
		if (event.key === 'ArrowUp' || event.key === 'ArrowDown')
			return;

		const newEvent = new KeyboardEvent('keydown', event.nativeEvent);

		inputRef.current.focus();
		inputRef.current.dispatchEvent(newEvent);

		showSelect();
	}, [showSelect]);

	const scrollToOptionIfSelected = useCallback((optionElement, optionValue) => {
		if (optionValue !== value)
			return;

		try {
			// Non-standard and not currently supported on Firefox 
			optionElement?.scrollIntoViewIfNeeded();
		} catch {
			optionElement?.scrollIntoView({
				behavior: 'instant',
				block: 'nearest'
			});
		}
	}, [value]);

	const optionOnClick = useCallback((option, event) => {
		console.log('optionOnClick');
		console.log(JSON.stringify(option));

		event.preventDefault();
		// // TODO: Needed?
		// event.stopPropagation();

		onChange(option.value);
		setSearchText('');

		hideSelect();

		inputRef.current.focus();
	}, [onChange, setSearchText, hideSelect]);

	const selectOnChange = useCallback(event => {
		console.log('selectOnChange');

		// // TODO: Could just use value directly? (Would need to convert between int and string) [Could use the current `value` as a reference? (But not if null)]
		// const selectedOption = options.find(option => option.value == event.target.value);

		// console.log(JSON.stringify(selectedOption));

		// optionOnClick(selectedOption, event);
	}, [options, optionOnClick]);

	const selectOnInput = useCallback(event => {
		console.log('selectOnInput');

		// // TODO: Could just use value directly? (Would need to convert between int and string) [Could use the current `value` as a reference? (But not if null)]
		const selectedOption = options.find(option => option.value == event.target.value);

		console.log(JSON.stringify(selectedOption));

		optionOnClick(selectedOption, event);
	}, [options, optionOnClick]);

	const selectOnClick = useCallback(event => {
		console.log('selectOnClick');

		event.preventDefault();
		// TODO: Needed?
		event.stopPropagation();

		// hideSelect();
	}, [hideSelect]);

	const selectOnBlur = useCallback(event => {
		console.log('selectOnBlurThisIsALongMessage');

		// console.log(JSON.stringify(event.target.type));
		// console.log(JSON.stringify(event.target));
	}, []);

	const selectOnTouchEnd = useCallback(event => {
		console.log('selectOnTouchEnd');
		console.log(event.target.type);
		console.log(event.originalTarget?.type);
		console.log(event.explicitOriginalTarget?.type);

		event.preventDefault();

		const changedTouches = event.changedTouches;

		// if (changedTouches == null)
		// 	return;

		if (changedTouches != null) {
			// TODO: What if there's more than one?
			for (let changedTouch of changedTouches) {
				console.log(changedTouch.target?.type);
				console.log(changedTouch.screenY);
				console.log(changedTouch.pageY);
				console.log('screen');
				console.log(document.elementFromPoint(changedTouch.screenX, changedTouch.screenY)?.type);
				console.log('page');
				console.log(document.elementFromPoint(changedTouch.pageX, changedTouch.pageY)?.type);

				// TODO: Explicit target?
			}
		}

		console.log('end');
	}, []);

	const setCurrentlySelectedValueAndCloseDropdown = useCallback(event => {
		console.log('setCurrentlySelectedValueAndCloseDropdown');

		// TODO: Need to get select target value before closing?

		if (event.relatedTarget === selectRef.current)
			return;

		console.log('proceeding');

		hideSelect();
	}, [hideSelect]);

	const onInputChange = useCallback(event => {
		setSearchText(event.target.value);

		showSelect();
	}, [setSearchText, showSelect]);

	useEffect(() => {
		if (shouldShowSelect)
			return;

		setSearchText('');

		if (selectedOption.value === displaySelectedOption.value)
			return;

		onChange(displaySelectedOption.value);
	}, [shouldShowSelect, selectedOption, displaySelectedOption, onChange, setSearchText]);

	return (
		<div className={classNames('react-mini-searchable-select', shouldShowSelect ? 'open' : 'closed')}>
			<div className="input-and-icon">
				<input
					ref={inputRef}
					type="text"
					value={searchText}
					onChange={onInputChange}
					onKeyDown={onInputKeyDown}
					placeholder={selectedOption?.label}
					onBlur={setCurrentlySelectedValueAndCloseDropdown}
					onClick={showSelect}
				/>

				<div className="icon">
					{dropdownArrowIcon}
				</div>
			</div>

			<select
				ref={selectRef}
				size={Math.max(Math.min(visibleOptions.length, 10), 2)}
				onKeyDown={onSelectKeyDown}
				required={true}
				value={displaySelectedOption?.value}
				onInput={selectOnInput}
				onChange={selectOnChange}
				onClick={selectOnClick}
				// onTouchStart={event => { console.log('selectOnTouchStart'); event.preventDefault(); }}
				// TODO: Can we detect the sub-pressed element? 
				// Disables the select popup on Firefox
				onTouchEnd={selectOnTouchEnd}
				tabIndex="-1"
				onBlur={selectOnBlur}
			>
				{/* TODO: Testing on Safari, Firefox, Chrome, Edge, etc. (desktop and mobile for both versions) */}


				{/* // TODO: Could be its own separate div (But would need a new blank option with "hidden", then. Maybe "Please select"? */}
				<option key="no-results" value="" hidden={visibleOptions.length !== 0}>{noResultsText}</option>

				{
					visibleOptions.map(option => {
						return (
							<option
								ref={optionElement => scrollToOptionIfSelected(optionElement, option.value)}
								key={option.value}
								value={option.value}
								onClick={event => optionOnClick(option, event)}
								onMouseDown={event => { console.log('onMouseDown') }}
								onMouseUp={event => { console.log('onMouseUp') }}
								onTouchStart={event => { console.log('optionOnTouchStart') }}
								onTouchEnd={event => { console.log('optionOnTouchEnd'); optionOnClick(option, event) }}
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

export default ReactMiniSearchableSelect;