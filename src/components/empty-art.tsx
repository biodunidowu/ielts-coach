// Uxcel-style doodle illustration for empty states. Pure SVG, on-palette.
export function EmptyPracticeArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 150" fill="none" className={className} role="img" aria-label="No practice sessions yet">
      <ellipse cx="110" cy="128" rx="72" ry="12" fill="var(--lilac)" />
      <g className="animate-float-slow" style={{ animationDelay: "0s" }}>
        <rect x="78" y="28" width="64" height="84" rx="12" fill="#fff" stroke="var(--ink)" strokeOpacity="0.12" strokeWidth="2" />
        <rect x="98" y="20" width="24" height="12" rx="6" fill="var(--sun)" stroke="var(--ink)" strokeOpacity="0.12" strokeWidth="2" />
        <line x1="90" y1="52" x2="130" y2="52" stroke="var(--ink)" strokeOpacity="0.15" strokeWidth="5" strokeLinecap="round" />
        <line x1="90" y1="66" x2="118" y2="66" stroke="var(--ink)" strokeOpacity="0.15" strokeWidth="5" strokeLinecap="round" />
        <circle cx="97" cy="90" r="11" fill="var(--mint)" />
        <path d="M92.5 90.5l3.2 3.2 6-6.4" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="114" y1="86" x2="130" y2="86" stroke="var(--ink)" strokeOpacity="0.15" strokeWidth="5" strokeLinecap="round" />
        <line x1="114" y1="98" x2="126" y2="98" stroke="var(--ink)" strokeOpacity="0.15" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g className="animate-float-slow" style={{ animationDelay: "1.2s", ["--fl-rot" as string]: "-12deg" }}>
        <rect x="146" y="66" width="14" height="52" rx="4" transform="rotate(24 146 66)" fill="var(--brand)" />
        <path d="M150.5 112.5l10.5 4.6-3.6 8.6z" fill="var(--ink)" />
      </g>
      <g className="animate-float-slow" style={{ animationDelay: "0.6s" }}>
        <path d="M52 44l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6z" fill="var(--sun)" stroke="var(--ink)" strokeOpacity="0.15" strokeWidth="1.5" />
      </g>
      <g className="animate-float-slow" style={{ animationDelay: "1.8s" }}>
        <path d="M172 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="var(--brand)" />
      </g>
      <path d="M30 108c10-8 18 4 28-2s14-10 22-4" stroke="var(--ink)" strokeOpacity="0.2" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 6" />
      <circle cx="188" cy="108" r="7" fill="var(--peach)" stroke="var(--ink)" strokeOpacity="0.12" strokeWidth="2" />
    </svg>
  );
}
