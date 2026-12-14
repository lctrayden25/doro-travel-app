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