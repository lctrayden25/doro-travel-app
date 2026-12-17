interface Props {
    origin: string;
    dest: string;
}

export default function RouteSchematic({ origin, dest }: Props) {
    return (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)]" aria-hidden>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-foreground" />
            <span className="min-w-0 truncate text-[14px] font-medium">{origin}</span>
            <span className="h-px min-w-8 flex-1 bg-accent" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
            <span className="min-w-0 truncate text-[14px] font-medium">{dest}</span>
        </div>
    );
}
