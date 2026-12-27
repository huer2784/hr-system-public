import * as React from 'react';
import { NumberField as BaseNumberField } from '@base-ui/react/number-field';

import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import IconButton from '@mui/material/IconButton';

import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

import type { SxProps, Theme } from '@mui/material/styles';

/**
 * SSR에서 FormControl이 초기 filled 상태를
 * 올바르게 판단할 수 있도록 넣는 placeholder 컴포넌트
 */
function SSRInitialFilled() {
  return null;
}

SSRInitialFilled.muiName = 'Input';

type NumberFieldProps = BaseNumberField.Root.Props & {
  label?: React.ReactNode;
  size?: 'small' | 'medium';
  error?: boolean;
  fullWidth?: boolean;
  helperText?: React.ReactNode;
  sx?: SxProps<Theme>;
  showControls? : boolean;
  maxLength? : number;
};

export default function NumberField({
  id: idProp,
  label,
  error = false,
  size = 'medium',
  fullWidth = false,
  helperText,
  sx,
  showControls = false,
  maxLength,
  ...other
}: NumberFieldProps) {
  let id = React.useId();

  if (idProp) {
    id = idProp;
  }

  return (
    <BaseNumberField.Root
      {...other}
      render={(props, state) => (
        <FormControl
          ref={props.ref}
          size={size}
          fullWidth={fullWidth}
          disabled={state.disabled}
          required={state.required}
          error={error}
          variant="outlined"
          sx={sx}
        >
          {props.children}
        </FormControl>
      )}
    >
      <SSRInitialFilled {...other} />

      {label && (
        <InputLabel htmlFor={id}>
          {label}
        </InputLabel>
      )}

      <BaseNumberField.Input
        id={id}
        maxLength={maxLength}
        render={(props, state) => (
          <OutlinedInput
            label={label}
            inputRef={props.ref}
            value={state.inputValue}
            onBlur={props.onBlur}
            onChange={props.onChange}
            onKeyUp={props.onKeyUp}
            onKeyDown={props.onKeyDown}
            onFocus={props.onFocus}
            size={size}
            aria-describedby={
              helperText ? `${id}-helper-text` : undefined
            }
            slotProps={{
              input: props,
            }}
            endAdornment={ showControls &&
              <InputAdornment
                position="end"
                sx={{
                  ml: 0,
                  mr: 0,
                  height: '100%',
                  maxHeight: 'none',
                  alignSelf: 'stretch',
                  flexDirection: 'column',

                  borderLeft: '1px solid',
                  borderColor: 'divider',

                  '& .MuiIconButton-root': {
                    width: 36,
                    height: '50%',
                    p: 0,
                    borderRadius: 0,
                  },
                }}
              >
                <BaseNumberField.Increment
                  render={
                    <IconButton
                      size={size}
                      tabIndex={-1}
                      aria-label="Increase"
                    />
                  }
                >
                  <KeyboardArrowUpIcon
                    fontSize="small"
                    sx={{
                      transform: 'translateY(1px)',
                    }}
                  />
                </BaseNumberField.Increment>

                <BaseNumberField.Decrement
                  render={
                    <IconButton
                      size={size}
                      tabIndex={-1}
                      aria-label="Decrease"
                    />
                  }
                >
                  <KeyboardArrowDownIcon
                    fontSize="small"
                    sx={{
                      transform: 'translateY(-1px)',
                    }}
                  />
                </BaseNumberField.Decrement>
              </InputAdornment>
            }
            sx={{
              pr: 0,
              borderRadius: 0,
            }}
          />
        )}
      />

      {helperText && (
        <FormHelperText
          id={`${id}-helper-text`}
          sx={{
            ml: 0,
          }}
        >
          {helperText}
        </FormHelperText>
      )}
    </BaseNumberField.Root>
  );
}