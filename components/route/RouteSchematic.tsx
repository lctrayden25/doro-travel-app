interface Props {
    origin: string;
    dest: string;
}

export default function RouteSchematic({ origin, dest }: Props) {
    return (
        <div className="mt-6 bg-[#e7eef2]" aria-hidden>
            <svg viewBox="0 0 640 92" className="h-[92px] w-full" style={{ fontFamily: 'inherit' }}>
                <path
                    d="M72 62 C 200 62, 260 30, 320 36 S 460 66, 568 42"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                />
                <circle cx="72" cy="62" r="5" fill="var(--foreground)" />
                <circle cx="568" cy="42" r="5" fill="var(--accent)" />
                <text x="16" y="82" fill="var(--foreground)" fontSize="13">
                    {origin}
                </text>
                <text x="624" y="22" fill="var(--foreground)" fontSize="13" textAnchor="end">
                    {dest}
                </text>
            </svg>
        </div>
    );
}
