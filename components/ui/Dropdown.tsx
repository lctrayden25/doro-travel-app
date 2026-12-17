'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption<T extends string> {
    id: T;
    label: string;
    detail?: string;
}

interface Props<T extends string> {
    label: string;
    value: T;
    options: DropdownOption<T>[];
    onChange: (next: T) => void;
    align?: 'left' | 'right';
}

export default function Dropdown<T extends string>({
    label,
    value,
    options,
    onChange,
    align = 'left',
}: Props<T>) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const listId = useId();
    const selected = options.find((option) => option.id === value) ?? options[0];

    useEffect(() => {
        if (!open) return;

        function onPointerDown(event: PointerEvent) {
            if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
        }
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') setOpen(false);
        }

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    if (!selected) return null;

    return (
        <div ref={rootRef} className="relative">
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpen((current) => !current)}
                className="flex h-8 items-center gap-1.5 rounded-full bg-card px-3 text-[13px] font-medium shadow-[0_1px_4px_rgba(0,0,0,0.06)] hover:bg-[#fff7f2] cursor-pointer"
            >
                <span className="text-muted">{label}</span>
                <span className="h-3 w-px bg-line" aria-hidden />
                <span>{selected.label}</span>
                <ChevronDown
                    size={14}
                    aria-hidden
                    className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`}
                />
            </button>
            {open && (
                <ul
                    id={listId}
                    role="listbox"
                    aria-label={label}
                    className={`absolute z-30 mt-2 min-w-40 overflow-hidden rounded-2xl bg-card py-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${align === 'right' ? 'right-0' : 'left-0'}`}
                >
                    {options.map((option) => {
                        const isSelected = option.id === value;
                        return (
                            <li key={option.id} role="none">
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                        onChange(option.id);
                                        setOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between gap-4 px-3 py-2 text-left text-[13px] cursor-pointer ${isSelected
                                        ? 'bg-[#fff1e8] font-medium text-accent'
                                        : 'hover:bg-[#fff7f2]'
                                        }`}
                                >
                                    <span>{option.label}</span>
                                    {option.detail && (
                                        <span className={isSelected ? 'text-accent' : 'text-muted'}>{option.detail}</span>
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
