import { Bus, Car, TrainFront, type LucideIcon } from 'lucide-react';

export type ModeIconKind = 'car' | 'bus' | 'train';

export function modeIconKind(isCharter: boolean, modeName: string): ModeIconKind {
    if (isCharter) return 'car';
    if (modeName.includes('巴士')) return 'bus';
    return 'train';
}

const ICONS: Record<ModeIconKind, LucideIcon> = {
    train: TrainFront,
    bus: Bus,
    car: Car,
};

interface Props {
    isCharter: boolean;
    modeName: string;
}

export default function ModeIcon({ isCharter, modeName }: Props) {
    const Icon = ICONS[modeIconKind(isCharter, modeName)];

    return (
        <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fff1e8] text-accent"
        >
            <Icon size={20} />
        </span>
    );
}
