'use client';

import { createContext, useContext, useState } from 'react';
import { SupportedCurrency } from '@/lib/format';

export const CURRENCIES: { id: SupportedCurrency; label: string; name: string }[] = [
    { id: 'HKD', label: 'HK$', name: '港幣' },
    { id: 'JPY', label: '¥', name: '日圓' },
    { id: 'TWD', label: 'NT$', name: '新台幣' },
    { id: 'THB', label: '฿', name: '泰銖' },
    { id: 'KRW', label: '₩', name: '韓元' },
    { id: 'VND', label: '₫', name: '越南盾' },
    { id: 'MYR', label: 'RM', name: '馬來西亞令吉' },
];

interface CurrencyContextValue {
    currency: SupportedCurrency;
    setCurrency: (next: SupportedCurrency) => void;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
    const [currency, setCurrency] = useState<SupportedCurrency>('HKD');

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
