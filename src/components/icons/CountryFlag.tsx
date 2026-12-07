import React, { useState } from 'react';

interface CountryFlagProps {
  countryCode: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  label?: string;
}

const SIZE_MAP = {
  xs: 'h-3.5 w-5',
  sm: 'h-4 w-6',
  md: 'h-5 w-7',
  lg: 'h-7 w-10',
  xl: 'h-9 w-13',
};

/**
 * Crisp real National Flag renderer (renders true colorful country flags on Windows, macOS & Mobile)
 */
export const CountryFlag: React.FC<CountryFlagProps> = ({
  countryCode,
  size = 'md',
  className = '',
  label,
}) => {
  const [errored, setErrored] = useState(false);
  const cc = countryCode.toLowerCase();

  if (errored) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-[4px] border border-[#D7C8A5] bg-[#E8E5D8] text-[9px] font-bold uppercase text-[#102B1E] ${SIZE_MAP[size]} ${className}`}
      >
        {cc}
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w80/${cc}.png`}
      srcSet={`https://flagcdn.com/w160/${cc}.png 2x`}
      alt={label || `${cc.toUpperCase()} flag`}
      loading="lazy"
      onError={() => setErrored(true)}
      className={`inline-block shrink-0 rounded-[4px] border border-[#102B1E]/12 object-cover shadow-[0_1px_3px_rgba(16,43,30,0.14)] ${SIZE_MAP[size]} ${className}`}
    />
  );
};
