import routesData from '@/data/routes.json';
import { RouteItem } from '@/types/transport';

export interface NodeMeta {
    code: string;
    nameZh: string;
    nameEn: string;
    slug: string;
    country: string;
    city: string;
}

export const NODES_MAP: Record<string, NodeMeta> = {
    NRT: { code: 'NRT', nameZh: '成田機場', nameEn: 'Narita Airport', slug: 'narita-airport', country: 'jp', city: 'tokyo' },
    HND: { code: 'HND', nameZh: '羽田機場', nameEn: 'Haneda Airport', slug: 'haneda-airport', country: 'jp', city: 'tokyo' },
    SHINJUKU: { code: 'SHINJUKU', nameZh: '新宿', nameEn: 'Shinjuku', slug: 'shinjuku', country: 'jp', city: 'tokyo' },
    UENO: { code: 'UENO', nameZh: '上野', nameEn: 'Ueno', slug: 'ueno', country: 'jp', city: 'tokyo' },
    TOKYO: { code: 'TOKYO', nameZh: '東京車站', nameEn: 'Tokyo Station', slug: 'tokyo-station', country: 'jp', city: 'tokyo' },
    SHIBUYA: { code: 'SHIBUYA', nameZh: '澀谷', nameEn: 'Shibuya', slug: 'shibuya', country: 'jp', city: 'tokyo' },
    ASAKUSA: { code: 'ASAKUSA', nameZh: '淺草', nameEn: 'Asakusa', slug: 'asakusa', country: 'jp', city: 'tokyo' },
    KIX: { code: 'KIX', nameZh: '關西機場', nameEn: 'Kansai Airport', slug: 'kansai-airport', country: 'jp', city: 'kansai' },
    NAMBA: { code: 'NAMBA', nameZh: '難波', nameEn: 'Namba', slug: 'namba', country: 'jp', city: 'kansai' },
    UMEDA: { code: 'UMEDA', nameZh: '梅田', nameEn: 'Umeda', slug: 'umeda', country: 'jp', city: 'kansai' },
    KYOTO: { code: 'KYOTO', nameZh: '京都車站', nameEn: 'Kyoto Station', slug: 'kyoto-station', country: 'jp', city: 'kansai' },
    KOBE: { code: 'KOBE', nameZh: '神戶三宮', nameEn: 'Kobe Sannomiya', slug: 'kobe-sannomiya', country: 'jp', city: 'kansai' },
    CTS: { code: 'CTS', nameZh: '新千歲機場', nameEn: 'New Chitose Airport', slug: 'new-chitose-airport', country: 'jp', city: 'hokkaido' },
    SAPPORO: { code: 'SAPPORO', nameZh: '札幌', nameEn: 'Sapporo', slug: 'sapporo', country: 'jp', city: 'hokkaido' },
    OTARU: { code: 'OTARU', nameZh: '小樽', nameEn: 'Otaru', slug: 'otaru', country: 'jp', city: 'hokkaido' },
    FUK: { code: 'FUK', nameZh: '福岡機場', nameEn: 'Fukuoka Airport', slug: 'fukuoka-airport', country: 'jp', city: 'fukuoka' },
    HAKATA: { code: 'HAKATA', nameZh: '博多', nameEn: 'Hakata', slug: 'hakata', country: 'jp', city: 'fukuoka' },
    OKA: { code: 'OKA', nameZh: '那霸機場', nameEn: 'Naha Airport', slug: 'naha-airport', country: 'jp', city: 'okinawa' },
    NAHA: { code: 'NAHA', nameZh: '那霸', nameEn: 'Naha', slug: 'naha', country: 'jp', city: 'okinawa' },
    ONNA: { code: 'ONNA', nameZh: '恩納', nameEn: 'Onna', slug: 'onna', country: 'jp', city: 'okinawa' },
};

export interface RoutePair {
    country: string;
    city: string;
    routeSlug: string;
    origin: NodeMeta;
    dest: NodeMeta;
    routes: RouteItem[];
}

const typedRoutes = routesData as RouteItem[];

/**
 * 取得所有不重複的起訖點組合（供 generateStaticParams、首頁列表與 Sitemap 使用）
 */
export function getAllRoutePairs(): RoutePair[] {
    const pairMap = new Map<string, RoutePair>();

    for (const route of typedRoutes) {
        const originMeta = NODES_MAP[route.origin];
        const destMeta = NODES_MAP[route.dest];
        if (!originMeta || !destMeta) continue;

        const routeSlug = `${originMeta.slug}-to-${destMeta.slug}`;
        const key = `${originMeta.country}/${originMeta.city}/${routeSlug}`;

        if (!pairMap.has(key)) {
            pairMap.set(key, {
                country: originMeta.country,
                city: originMeta.city,
                routeSlug,
                origin: originMeta,
                dest: destMeta,
                routes: [],
            });
        }
        pairMap.get(key)!.routes.push(route);
    }

    return Array.from(pairMap.values());
}

/**
 * 根據 URL 參數取得單一起訖點組合
 */
export function getRoutePairByParams(
    country: string,
    city: string,
    routeSlug: string
): RoutePair | undefined {
    return getAllRoutePairs().find(
        (p) =>
            p.country === country.toLowerCase() &&
            p.city === city.toLowerCase() &&
            p.routeSlug === routeSlug.toLowerCase()
    );
}