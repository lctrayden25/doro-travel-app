import { cacheLife } from 'next/cache';

export const baseCurrency = 'HKD' as const;

export interface ExchangeRates {
    JPY: number;
    HKD: number;
    TWD: number;
    THB: number;
    KRW: number;
    VND: number;
    MYR: number;
    updatedAt: string;
}

// 安全預設值（當外部 API 異常時自動降級使用，防止 Build 失敗）
// 除數是 1 單位外幣值多少港幣，結果為 1 港幣可換的數量
const FALLBACK_RATES: ExchangeRates = {
    HKD: 1,
    JPY: 1 / 0.0483,
    TWD: 1 / 0.2366,
    THB: 1 / 0.2305,
    KRW: 1 / 0.00579,
    VND: 1 / 0.000301,
    MYR: 1 / 1.874,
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
            MYR: Number(data.rates.MYR),
            updatedAt: dateStr,
        };
    } catch (error) {
        console.warn('⚠️ 無法取得即時匯率，已切換至安全預設匯率：', error);
        return FALLBACK_RATES;
    }
}