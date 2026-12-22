import React, { useState, useEffect, useReducer, useRef, useCallback, useMemo } from 'react';
import classNames from 'classnames';
import { FontAwesomeSvgIcon } from 'react-fontawesome-svg-icon';
import { faAngleDown } from '@fortawesome/free-solid-svg-icons';
import { Span, Div, Button, Label, H1, H2, H3, H4, H5, H6, A, TranslatableLink, Li, Option, P, getTranslation } from './translation';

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

const SearchableSelect = React.memo((props) => {
	const {
		value,
		onChange,
		options,
		
	} = props;

	const [messages, setMessages] = useState([]);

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

	const addMessage = useCallback(newMessage => {
		console.log(newMessage);

		setMessages(oldMessages => [...oldMessages, newMessage]);
	}, [setMessages]);

	// Everything works except for re-selecting the currently selected option on Firefox mobile

	const onInputKeyDown = useCallback(event => {
		addMessage('onInputKeyDown');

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
		addMessage('optionOnClick');
		addMessage(JSON.stringify(option));

		event.preventDefault();
		// // TODO: Needed?
		// event.stopPropagation();

		onChange(option.value);
		setSearchText('');

		hideSelect();

		inputRef.current.focus();
	}, [onChange, setSearchText, hideSelect]);

	const selectOnChange = useCallback(event => {
		addMessage('selectOnChange');

		// // TODO: Could just use value directly? (Would need to convert between int and string) [Could use the current `value` as a reference? (But not if null)]
		// const selectedOption = options.find(option => option.value == event.target.value);

		// addMessage(JSON.stringify(selectedOption));

		// optionOnClick(selectedOption, event);
	}, [options, optionOnClick]);

	const selectOnInput = useCallback(event => {
		addMessage('selectOnInput');

		// // TODO: Could just use value directly? (Would need to convert between int and string) [Could use the current `value` as a reference? (But not if null)]
		const selectedOption = options.find(option => option.value == event.target.value);

		addMessage(JSON.stringify(selectedOption));

		optionOnClick(selectedOption, event);
	}, [options, optionOnClick]);

	const selectOnClick = useCallback(event => {
		addMessage('selectOnClick');

		event.preventDefault();
		// TODO: Needed?
		event.stopPropagation();

		// hideSelect();
	}, [hideSelect]);

	const selectOnBlur = useCallback(event => {
		addMessage('selectOnBlurThisIsALongMessage');

		// addMessage(JSON.stringify(event.target.type));
		// addMessage(JSON.stringify(event.target));
	}, []);

	const selectOnTouchEnd = useCallback(event => {
		addMessage('selectOnTouchEnd');
		addMessage(event.target.type);
		addMessage(event.originalTarget?.type);
		addMessage(event.explicitOriginalTarget?.type);

		event.preventDefault();

		const changedTouches = event.changedTouches;

		// if (changedTouches == null)
		// 	return;

		if (changedTouches != null) {
			// TODO: What if there's more than one?
			for (let changedTouch of changedTouches) {
				addMessage(changedTouch.target?.type);
				addMessage(changedTouch.screenY);
				addMessage(changedTouch.pageY);
				addMessage('screen');
				addMessage(document.elementFromPoint(changedTouch.screenX, changedTouch.screenY)?.type);
				addMessage('page');
				addMessage(document.elementFromPoint(changedTouch.pageX, changedTouch.pageY)?.type);

				// TODO: Explicit target?
			}
		}

		addMessage('end');
	}, []);

	const setCurrentlySelectedValueAndCloseDropdown = useCallback(event => {
		addMessage('setCurrentlySelectedValueAndCloseDropdown');

		// TODO: Need to get select target value before closing?

		if (event.relatedTarget === selectRef.current)
			return;

		addMessage('proceeding');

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
		<React.Fragment>

			<div style={{ height: '15em', flexDirection: 'column', overflow: 'auto' }}>
				{
					messages.map((message, messageIndex) => <div key={messageIndex}>{message ?? '<null>'}</div>)
				}
			</div>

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
						<FontAwesomeSvgIcon
							icon={faAngleDown}
							size="1x"
						/>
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
					// onTouchStart={event => { addMessage('selectOnTouchStart'); event.preventDefault(); }}
					// TODO: Can we detect the sub-pressed element? 
					// Disables the select popup on Firefox
					onTouchEnd={selectOnTouchEnd}
					tabIndex="-1"
					onBlur={selectOnBlur}
				>
					{/* TODO: Testing on Safari, Firefox, Chrome, Edge, etc. (desktop and mobile for both versions) */}


					{/* // TODO: Could be its own separate div (But would need a new blank option with "hidden", then. Maybe "Please select"? */}
					<Option key="no-results" value="" hidden={visibleOptions.length !== 0}>No results</Option>

					{
						visibleOptions.map(option => {
							return (
								<option
									ref={optionElement => scrollToOptionIfSelected(optionElement, option.value)}
									key={option.value}
									value={option.value}
									onClick={event => optionOnClick(option, event)}
									onMouseDown={event => { addMessage('onMouseDown') }}
									onMouseUp={event => { addMessage('onMouseUp') }}
									onTouchStart={event => { addMessage('optionOnTouchStart') }}
									onTouchEnd={event => { addMessage('optionOnTouchEnd'); optionOnClick(option, event) }}
								>
									{option.label}
								</option>
							);
						})
					}
				</select>
			</div>
		</React.Fragment>
	);
});

export default SearchableSelect;