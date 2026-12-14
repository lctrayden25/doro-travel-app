import nodesData from '@/data/nodes.json';
import routesData from '@/data/routes.json';
import { RouteItem } from '@/types/transport';

export interface NodeMeta {
    code: string;
    nameZh: string;
    nameEn: string;
    slug: string;
    country: string;
    city: string;
    currency: string;
}

export const NODES_MAP = nodesData as Record<string, NodeMeta>;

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