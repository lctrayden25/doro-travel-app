'use client';

import { createContext, useContext, useState } from 'react';
import { DisplayCurrency } from '@/lib/format';

export const CURRENCIES: { id: DisplayCurrency; label: string }[] = [
    { id: 'HKD', label: 'HK$' },
    { id: 'JPY', label: '¥' },
    { id: 'TWD', label: 'NT$' },
    { id: 'THB', label: '฿' },
    { id: 'KRW', label: '₩' },
];

interface CurrencyContextValue {
    currency: DisplayCurrency;
    setCurrency: (next: DisplayCurrency) => void;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
    const [currency, setCurrency] = useState<DisplayCurrency>('HKD');

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency }}>
            {children}
        </CurrencyContext.Provider>
    );
}

export function useCurrency(): CurrencyContextValue {
    const value = useContext(CurrencyContext);
    if (!value) {
        throw new Error('useCurrency 必須放在 CurrencyProvider 裡');
    }
    return value;
}
