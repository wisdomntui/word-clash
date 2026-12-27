import type {FormEvent} from 'react';
import {Button} from '../../../components/common/Button.tsx';
import {CloseIcon} from '../../game-setup/components/SetupIcons.tsx';
import {TextInput} from '../../../components/common/TextInput.tsx';
import {classNames} from '../../../utils/classNames.ts';

export type WordGuessFormProps = {
  value: string;
  error: string | null;
  disabled: boolean;
  maxLength: number;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function WordGuessForm({
  value,
  error,
  disabled,
  maxLength,
  onChange,
  onSubmit,
}: WordGuessFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!disabled) {
      onSubmit();
    }
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
      <div className="relative">
        <label className="sr-only" htmlFor="next-word">
          Enter a word
        </label>
        <TextInput
          id="next-word"
          name="next-word"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={maxLength}
          disabled={disabled}
          invalid={Boolean(error)}
          aria-describedby={error ? 'next-word-error' : undefined}
          placeholder="Enter a word"
          className="pr-12"
        />
        {value.length > 0 ? (
          <button
            type="button"
            onClick={() => onChange('')}
            disabled={disabled}
            aria-label="Clear word"
            className={classNames(
              'absolute inset-y-0 right-1 inline-flex size-11 items-center justify-center text-text-muted',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              'disabled:opacity-40',
            )}
          >
            <CloseIcon />
          </button>
        ) : null}
      </div>
      {error ? (
        <p id="next-word-error" role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="submit"
        fullWidth
        disabled={disabled}
        className="min-h-12 rounded-lg text-base font-bold"
      >
        Submit
      </Button>
    </form>
  );
}
