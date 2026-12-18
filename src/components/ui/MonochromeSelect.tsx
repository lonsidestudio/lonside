'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface MonochromeSelectOption<T extends string> {
  value: T;
  label: string;
  meta?: string;
}

interface MonochromeSelectProps<T extends string> {
  id: string;
  labelId?: string;
  value: T;
  options: ReadonlyArray<MonochromeSelectOption<T>>;
  onChange: (value: T) => void;
}

export default function MonochromeSelect<T extends string>({
  id,
  labelId,
  value,
  options,
  onChange,
}: MonochromeSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((option) => option.value === value)
    )
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const selectedOption = options[selectedIndex] ?? options[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setHighlightedIndex(selectedIndex);
      }
      return next;
    });
  };

  const handleSelect = (optionValue: T) => {
    onChange(optionValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(selectedIndex);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(selectedIndex);
      } else {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (event.key === 'Home' && open) {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === 'End' && open) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if ((event.key === 'Enter' || event.key === ' ') && open) {
      event.preventDefault();
      const target = options[highlightedIndex];
      if (target) {
        handleSelect(target.value);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={labelId ? `${labelId} ${id}` : undefined}
        onClick={handleToggle}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full px-4 py-3 rounded-xl border bg-white text-left text-sm text-black flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none min-h-[46px] cursor-pointer ${
          open
            ? 'border-black'
            : 'border-black/[0.14] hover:border-black/45 focus-visible:border-black'
        }`}
      >
        <span className="truncate font-normal text-black">{selectedOption?.label}</span>
        <span className="inline-flex items-center gap-2.5 shrink-0">
          {selectedOption?.meta && (
            <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-500">
              {selectedOption.meta}
            </span>
          )}
          <ChevronDown
            aria-hidden="true"
            className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
              open ? 'rotate-180 text-black' : ''
            }`}
          />
        </span>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl border border-black/20 bg-white p-1.5 space-y-0.5 origin-top animate-[dropdownIn_140ms_cubic-bezier(0.22,1,0.36,1)]"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  handleSelect(option.value);
                }}
                className={`min-h-[44px] px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition-colors duration-100 select-none ${
                  isSelected
                    ? 'bg-black text-white'
                    : isHighlighted
                      ? 'bg-zinc-100 text-black'
                      : 'text-zinc-800'
                }`}
              >
                <span className="text-sm leading-snug">{option.label}</span>
                <span className="inline-flex items-center gap-2.5 shrink-0">
                  {option.meta && (
                    <span
                      className={`font-mono text-[11px] uppercase tracking-[0.12em] ${
                        isSelected ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      {option.meta}
                    </span>
                  )}
                  {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
