const AIRPORT_IMAGES: Record<string, string> = {
    NRT: '/images/airport-nrt.jpg',
    HND: '/images/airport-hnd.jpg',
    KIX: '/images/airport-kix.jpg',
    CTS: '/images/airport-cts.jpg',
    FUK: '/images/airport-fuk.jpg',
    OKA: '/images/airport-oka.jpg',
    TPE: '/images/airport-tpe.jpg',
    RMQ: '/images/airport-rmq.jpg',
    KHH: '/images/airport-khh.jpg',
};

export const HERO_IMAGE = '/images/hero-airport.jpg';

export function placeImage(code: string): string {
    return AIRPORT_IMAGES[code] ?? HERO_IMAGE;
}
