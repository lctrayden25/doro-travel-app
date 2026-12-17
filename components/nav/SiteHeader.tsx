'use client';

import Link from 'next/link';
import { CURRENCIES, useCurrency } from './CurrencyProvider';

export default function SiteHeader() {
    const { currency, setCurrency } = useCurrency();

    return (
        <header className="sticky top-0 z-20 border-b border-line bg-card/95 backdrop-blur">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
                <Link href="/" className="flex items-center gap-2 text-[17px] font-semibold tracking-tight">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
                        <PlaneMark />
                    </span>
                    Doro
                </Link>
                <div className="flex rounded-full bg-[#f0f0f0] p-1" role="group" aria-label="幣別">
                    {CURRENCIES.map((option) => {
                        const selected = currency === option.id;
                        return (
                            <button
                                key={option.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setCurrency(option.id)}
                                className={`min-h-8 rounded-full px-3 text-[13px] font-medium ${
                                    selected ? 'bg-card text-accent shadow-sm' : 'text-muted hover:text-foreground'
                                }`}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </header>
    );
}

function PlaneMark() {
    return (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
            <path
                d="M3 12.5 21 4l-6.2 16-2.6-6.2L3 12.5Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
            />
        </svg>
    );
}
