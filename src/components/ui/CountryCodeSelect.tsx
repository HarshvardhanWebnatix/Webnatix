"use client";

import {
  POPULAR_COUNTRY_CODES,
  OTHER_COUNTRY_CODES,
} from "@/lib/countryCodes";

interface CountryCodeSelectProps {
  /** Selected ISO 3166-1 alpha-2 country code (e.g. "IN", "US", "GB"). */
  value: string;
  onChange: (iso: string) => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * Worldwide country dial-code dropdown supporting every country so clients
 * from any region can select their dialing prefix before their phone number.
 */
export function CountryCodeSelect({
  value,
  onChange,
  className,
  ariaLabel = "Country calling code",
}: CountryCodeSelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel}
      className={
        className ||
        "w-[140px] sm:w-[162px] shrink-0 px-2.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs font-bold text-slate-700 focus:bg-white focus:border-[#0066cc] outline-none cursor-pointer truncate"
      }
    >
      <optgroup label="Key Regions">
        {POPULAR_COUNTRY_CODES.map((c) => (
          <option key={c.iso} value={c.iso}>
            {c.flag} {c.iso} {c.dial} · {c.name}
          </option>
        ))}
      </optgroup>
      <optgroup label="All Countries (A–Z)">
        {OTHER_COUNTRY_CODES.map((c) => (
          <option key={c.iso} value={c.iso}>
            {c.flag} {c.iso} {c.dial} · {c.name}
          </option>
        ))}
      </optgroup>
    </select>
  );
}
