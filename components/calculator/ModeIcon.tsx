export type ModeIconKind = 'car' | 'bus' | 'train';

export function modeIconKind(isCharter: boolean, modeName: string): ModeIconKind {
    if (isCharter) return 'car';
    if (modeName.includes('巴士')) return 'bus';
    return 'train';
}

const SURFACE: Record<ModeIconKind, string> = {
    train: '#fff1e8',
    bus: '#fff1e8',
    car: '#fff1e8',
};

interface Props {
    isCharter: boolean;
    modeName: string;
}

export default function ModeIcon({ isCharter, modeName }: Props) {
    const kind = modeIconKind(isCharter, modeName);

    return (
        <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
            style={{ background: SURFACE[kind] }}
        >
            {kind === 'train' && <TrainMark />}
            {kind === 'bus' && <BusMark />}
            {kind === 'car' && <CarMark />}
        </span>
    );
}

function TrainMark() {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <rect x="5" y="3.5" width="14" height="12" rx="1.5" fill="none" stroke="#ff5b00" strokeWidth="1.6" />
            <path d="M5 10h14" stroke="#ff5b00" strokeWidth="1.6" />
            <circle cx="8.5" cy="19" r="1.5" fill="#ff5b00" />
            <circle cx="15.5" cy="19" r="1.5" fill="#ff5b00" />
        </svg>
    );
}

function BusMark() {
    return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
            <rect x="2.5" y="7" width="19" height="8" rx="1.5" fill="none" stroke="#ff5b00" strokeWidth="1.6" />
            <path d="M6.5 7v4.5M11 7v4.5M15.5 7v4.5" stroke="#ff5b00" strokeWidth="1.4" />
            <circle cx="7" cy="17.5" r="1.6" fill="#ff5b00" />
            <circle cx="17" cy="17.5" r="1.6" fill="#ff5b00" />
        </svg>
    );
}

function CarMark() {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <path
                d="M5 14.5h14l-1.6-4.2a1.5 1.5 0 0 0-1.4-1H8a1.5 1.5 0 0 0-1.4 1L5 14.5Z"
                fill="none"
                stroke="#ff5b00"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
            <path d="M4 14.5h16V17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2.5Z" fill="none" stroke="#ff5b00" strokeWidth="1.6" />
            <circle cx="8" cy="18.5" r="1.4" fill="#ff5b00" />
            <circle cx="16" cy="18.5" r="1.4" fill="#ff5b00" />
        </svg>
    );
}
