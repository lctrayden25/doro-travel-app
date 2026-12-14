import { MetadataRoute } from 'next';
import { getAllRoutePairs } from '@/lib/data-loader';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://doro.app';

    const routeUrls = getAllRoutePairs().map((pair) => ({
        url: `${baseUrl}/${pair.country}/${pair.city}/${pair.routeSlug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }));

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        ...routeUrls,
    ];
}