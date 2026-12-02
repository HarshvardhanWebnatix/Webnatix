"use client";

import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
  type KeyboardEvent,
} from "react";
import { Search, X } from "lucide-react";
import {
  ALL_COUNTRY_CODES,
  POPULAR_COUNTRY_CODES,
  OTHER_COUNTRY_CODES,
  getCountryByIso,
  type CountryDialCode,
} from "@/lib/countryCodes";

/** Renders a crisp 3:2 SVG flag from `/public/flags/` with emoji fallback. */
function CountryFlag({
  country,
  className = "w-5 h-[14px]",
}: {
  country: CountryDialCode;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span
        className={`inline-flex items-center justify-center text-sm leading-none shrink-0 ${className}`}
        aria-hidden="true"
      >
        {country.flag}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${country.iso}.svg`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      onError={() => setImgError(true)}
      className={`${className} rounded-[2px] object-cover ring-1 ring-black/10 shrink-0 select-none`}
    />
  );
}

/** Small filled triangle caret matching the reference UI (flips up when open). */
function CaretTriangle({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 10 6"
      aria-hidden="true"
      className={`w-2 h-1.5 shrink-0 transition-transform duration-150 ${
        open ? "rotate-180 text-[#0066cc]" : "text-slate-700"
      }`}
      fill="currentColor"
    >
      <path d="M0.8 0.8L5 5.2L9.2 0.8H0.8Z" />
    </svg>
  );
}

function filterCountries(query: string): CountryDialCode[] {
  const raw = query.trim().toLowerCase();
  if (!raw) return ALL_COUNTRY_CODES;

  const normalizedDialQuery = raw.replace(/^\+/, "");

  return ALL_COUNTRY_CODES.filter((country) => {
    const nameMatch = country.name.toLowerCase().includes(raw);
    const isoMatch = country.iso.toLowerCase().includes(raw);
    const dialMatch =
      country.dial.toLowerCase().includes(raw) ||
      country.dial.replace(/^\+/, "").includes(normalizedDialQuery);
    return nameMatch || isoMatch || dialMatch;
  }).sort((a, b) => {
    const aNameStart = a.name.toLowerCase().startsWith(raw) ? 0 : 1;
    const bNameStart = b.name.toLowerCase().startsWith(raw) ? 0 : 1;
    if (aNameStart !== bNameStart) return aNameStart - bNameStart;

    const aIsoExact = a.iso.toLowerCase() === raw ? 0 : 1;
    const bIsoExact = b.iso.toLowerCase() === raw ? 0 : 1;
    if (aIsoExact !== bIsoExact) return aIsoExact - bIsoExact;

    const aDialStart = a.dial.replace(/^\+/, "").startsWith(normalizedDialQuery) ? 0 : 1;
    const bDialStart = b.dial.replace(/^\+/, "").startsWith(normalizedDialQuery) ? 0 : 1;
    return aDialStart - bDialStart;
  });
}

interface CountryDropdownProps {
  selectedIso: string;
  onSelect: (iso: string) => void;
  onClose: () => void;
  align?: "left" | "right";
}

/** Shared searchable dropdown popover with sticky searchbar and custom-styled list. */
function CountryDropdown({
  selectedIso,
  onSelect,
  onClose,
  align = "left",
}: CountryDropdownProps) {
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const isSearching = query.trim().length > 0;
  const filteredCountries = useMemo(() => filterCountries(query), [query]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-country-index="${highlightedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredCountries.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % filteredCountries.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredCountries.length > 0) {
        setHighlightedIndex(
          (prev) => (prev - 1 + filteredCountries.length) % filteredCountries.length
        );
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredCountries[highlightedIndex] ?? filteredCountries[0];
      if (target) {
        onSelect(target.iso);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  const renderRow = (country: CountryDialCode, index: number) => {
    const isSelected = country.iso === selectedIso;
    const isHighlighted = index === highlightedIndex;

    return (
      <button
        key={country.iso}
        type="button"
        role="option"
        aria-selected={isSelected}
        data-country-index={index}
        onMouseEnter={() => setHighlightedIndex(index)}
        onClick={() => onSelect(country.iso)}
        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
          isHighlighted
            ? "bg-slate-100/90"
            : isSelected
            ? "bg-blue-50/70"
            : "hover:bg-slate-50"
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <CountryFlag country={country} />
          <span
            className={`text-[13px] truncate ${
              isSelected ? "font-semibold text-slate-900" : "font-medium text-slate-700"
            }`}
          >
            {country.name}
          </span>
        </span>
        <span className="text-[13px] font-medium text-slate-400 tabular-nums shrink-0">
          {country.dial}
        </span>
      </button>
    );
  };

  return (
    <div
      role="listbox"
      aria-label="Select country calling code"
      className={`absolute top-full mt-1.5 z-50 w-full min-w-[280px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200/90 bg-white shadow-[0_16px_40px_-10px_rgba(15,23,42,0.18)] overflow-hidden ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      {/* Searchbar */}
      <div className="p-2.5 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-2 rounded-xl border border-[#0066cc] bg-white px-3 py-2 ring-2 ring-[#0066cc]/10">
          <Search size={15} className="text-slate-400 shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlightedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search country or code"
            aria-label="Search country or code"
            className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setHighlightedIndex(0);
                searchInputRef.current?.focus();
              }}
              aria-label="Clear country search"
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Country list */}
      <div
        ref={listRef}
        data-lenis-prevent
        className="max-h-[256px] overflow-y-auto py-1.5 country-dropdown-scroll"
      >
        {filteredCountries.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-slate-400">
            No countries matching &ldquo;{query}&rdquo;
          </div>
        ) : isSearching ? (
          filteredCountries.map((country, idx) => renderRow(country, idx))
        ) : (
          <>
            {POPULAR_COUNTRY_CODES.map((country, idx) => renderRow(country, idx))}
            <div className="my-1.5 mx-3.5 border-t border-slate-100" />
            {OTHER_COUNTRY_CODES.map((country, idx) =>
              renderRow(country, POPULAR_COUNTRY_CODES.length + idx)
            )}
          </>
        )}
      </div>
    </div>
  );
}

interface CountryCodeSelectProps {
  /** Selected ISO 3166-1 alpha-2 country code (e.g. "IN", "US", "GB"). */
  value: string;
  onChange: (iso: string) => void;
  className?: string;
  ariaLabel?: string;
  dropdownAlign?: "left" | "right";
}

/**
 * Searchable worldwide country dial-code dropdown supporting every country
 * with crisp SVG flags, country names, and dial codes.
 */
export function CountryCodeSelect({
  value,
  onChange,
  className,
  ariaLabel = "Country calling code",
  dropdownAlign = "left",
}: CountryCodeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = useMemo(() => getCountryByIso(value), [value]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={
          className ||
          "inline-flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700 hover:border-slate-300 focus:bg-white focus:border-[#0066cc] outline-none cursor-pointer"
        }
      >
        <CountryFlag country={selected} />
        <CaretTriangle open={isOpen} />
        <span className="tabular-nums text-slate-700">{selected.dial}</span>
      </button>

      {isOpen && (
        <CountryDropdown
          selectedIso={selected.iso}
          onSelect={(iso) => {
            onChange(iso);
            setIsOpen(false);
          }}
          onClose={() => setIsOpen(false)}
          align={dropdownAlign}
        />
      )}
    </div>
  );
}

interface PhoneInputProps {
  /** Selected ISO 3166-1 alpha-2 country code (e.g. "IN", "US", "GB"). */
  countryCode: string;
  onCountryChange: (iso: string) => void;
  /** Controlled phone number string (omit for uncontrolled input). */
  phone?: string;
  onPhoneChange?: (phone: string) => void;
  placeholder?: string;
  required?: boolean;
  name?: string;
  id?: string;
  ariaLabel?: string;
  /** Optional class override for the outer unified field container. */
  className?: string;
  /** Alignment for the searchable country dropdown popover. */
  dropdownAlign?: "left" | "right";
}

/**
 * Unified phone number field matching the flag + caret + divider + dial-code +
 * number input layout with a searchable country selector dropdown.
 */
export function PhoneInput({
  countryCode,
  onCountryChange,
  phone,
  onPhoneChange,
  placeholder = "Phone number",
  required = false,
  name,
  id,
  ariaLabel = "Phone number",
  className,
  dropdownAlign = "left",
}: PhoneInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selected = useMemo(() => getCountryByIso(countryCode), [countryCode]);

  const closeDropdown = useCallback((focusPhone = false) => {
    setIsOpen(false);
    if (focusPhone) {
      window.setTimeout(() => phoneInputRef.current?.focus(), 0);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  const isActive = isOpen || isFocused;

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-center w-full rounded-xl border transition-all ${
          isActive
            ? "border-[#0066cc] bg-white ring-2 ring-[#0066cc]/12"
            : "border-slate-200 bg-slate-50/50 hover:border-slate-300"
        } ${className || ""}`}
      >
        {/* Country flag + triangle caret trigger */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={`Select country code (${selected.name} ${selected.dial})`}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          className="flex items-center gap-2 pl-3.5 pr-2.5 py-2.5 shrink-0 cursor-pointer select-none focus:outline-none"
        >
          <CountryFlag country={selected} />
          <CaretTriangle open={isOpen} />
        </button>

        {/* Vertical divider */}
        <span className="h-5 w-px bg-slate-200 shrink-0" aria-hidden="true" />

        {/* Dial code prefix */}
        <span
          onClick={() => phoneInputRef.current?.focus()}
          className="pl-3 pr-1.5 text-xs font-semibold text-slate-700 shrink-0 select-none tabular-nums cursor-text"
        >
          {selected.dial}
        </span>

        {/* Phone number input */}
        <input
          ref={phoneInputRef}
          id={id}
          name={name}
          type="tel"
          autoComplete="tel-national"
          required={required}
          aria-label={ariaLabel}
          placeholder={placeholder}
          {...(phone !== undefined
            ? {
                value: phone,
                onChange: (e) => onPhoneChange?.(e.target.value),
              }
            : {})}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="flex-1 min-w-0 bg-transparent pr-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none"
        />
      </div>

      {isOpen && (
        <CountryDropdown
          selectedIso={selected.iso}
          onSelect={(iso) => {
            onCountryChange(iso);
            closeDropdown(true);
          }}
          onClose={() => {
            closeDropdown(false);
            triggerRef.current?.focus();
          }}
          align={dropdownAlign}
        />
      )}
    </div>
  );
}
