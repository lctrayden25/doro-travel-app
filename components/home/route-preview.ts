import { NodeMeta } from '@/lib/data-loader';

export interface RoutePreviewItem {
    country: string;
    city: string;
    routeSlug: string;
    origin: NodeMeta;
    dest: NodeMeta;
    modesCount: number;
    fastestMins: number;
    cheapestFare: number;
}
