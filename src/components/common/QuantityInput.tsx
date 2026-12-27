import React, { useEffect, useState } from 'react';

// Parse what the user typed. Returns 0 for empty / not-a-valid-whole-number
// (0 is the "no quantity yet" sentinel held by the parent while typing).
export const parseQuantity = (raw: string): number => {
  const digits = raw.replace(/\D/g, '');
  const n = parseInt(digits, 10);
  return Number.isFinite(n) && n >= 1 ? n : 0;
};

// Returns an error message when the quantity can't be submitted, else null.
export const quantityError = (qty: number | undefined | null, label = 'item'): string | null =>
  !qty || qty < 1 || !Number.isInteger(qty) ? `Quantity must be at least 1 for ${label}` : null;

interface Props extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: number;
  onChange: (value: number) => void;
}

// Keeps the raw text while typing so the field can be fully cleared; the
// parent gets 0 while empty and the field snaps to 1 on blur.
const QuantityInput: React.FC<Props> = ({ value, onChange, onBlur, ...rest }) => {
  const [raw, setRaw] = useState<string>(value >= 1 ? String(value) : '');

  // Follow outside changes (e.g. form reset) but never fight the user's typing.
  useEffect(() => {
    if (value >= 1) setRaw(prev => (parseQuantity(prev) === value ? prev : String(value)));
  }, [value]);

  return (
    <input
      {...rest}
      type="number"
      inputMode="numeric"
      min={1}
      step={1}
      value={raw}
      onChange={e => {
        const text = e.target.value;
        setRaw(text);
        onChange(parseQuantity(text));
      }}
      onBlur={e => {
        const n = parseQuantity(raw);
        const fixed = n >= 1 ? n : 1;
        setRaw(String(fixed));
        if (fixed !== value) onChange(fixed);
        onBlur?.(e);
      }}
    />
  );
};

export default QuantityInput;
