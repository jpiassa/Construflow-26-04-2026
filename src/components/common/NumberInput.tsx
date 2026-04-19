import React, { useState, useEffect } from 'react';
import { maskDecimal, parseDecimal } from '@/src/lib/masks';

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: number | null | undefined;
  onChange: (val: number) => void;
}

export function NumberInput({ value, onChange, className, ...props }: NumberInputProps) {
  const [inputValue, setInputValue] = useState(value?.toString().replace('.', ',') || '');

  useEffect(() => {
    const currentNum = parseDecimal(inputValue);
    if (currentNum !== value) {
      setInputValue(value?.toString().replace('.', ',') || '');
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = maskDecimal(e.target.value);
    setInputValue(masked);
    const num = parseDecimal(masked);
    onChange(num);
  };

  return (
    <input
      {...props}
      type="text"
      inputMode="decimal"
      value={inputValue}
      onChange={handleChange}
      className={className}
    />
  );
}
