import { cacheLife } from 'next/cache';

export type SupportedCurrency = 'JPY' | 'HKD' | 'TWD' | 'THB' | 'KRW' | 'VND';
export const baseCurrency = 'HKD' as const;

export interface ExchangeRates {
    JPY: number;
    HKD: number;
    TWD: number;
    THB: number;
    KRW: number;
    VND: number;
    updatedAt: string;
}

// 安全預設值（當外部 API 異常時自動降級使用，防止 Build 失敗）
// 以 1 港幣計：約 19.23 日圓、4.13 新台幣
const FALLBACK_RATES: ExchangeRates = {
    HKD: 1,
    JPY: 1 / 0.052,
    TWD: 0.215 / 0.052,
    THB: 0.215 / 0.052,
    KRW: 0.215 / 0.052,
    VND: 0.215 / 0.052,
    updatedAt: '預設參考匯率',
};

/**
 * 在 Server Component 抓取以港幣為基準的匯率，結果快取一天。
 */
export async function getExchangeRates(): Promise<ExchangeRates> {
    'use cache';
    cacheLife('days');

    try {
        const res = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);

        if (!res.ok) {
            throw new Error(`匯率 API 請求失敗: ${res.status}`);
        }

        const data = await res.json();

        if (data?.result !== 'success' || !data?.rates?.JPY || !data?.rates?.TWD) {
            throw new Error('匯率 API 回傳格式異常');
        }

        const dateStr = data.time_last_update_utc
            ? new Date(data.time_last_update_utc).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0];

        return {
            HKD: 1,
            JPY: Number(data.rates.JPY),
            TWD: Number(data.rates.TWD),
            THB: Number(data.rates.THB),
            KRW: Number(data.rates.KRW),
            VND: Number(data.rates.VND),
            updatedAt: dateStr,
        };
    } catch (error) {
        console.warn('⚠️ 無法取得即時匯率，已切換至安全預設匯率：', error);
        return FALLBACK_RATES;
    }
}