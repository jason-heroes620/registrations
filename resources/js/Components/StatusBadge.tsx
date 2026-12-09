interface StatusBadgeProps {
    status: string;
    label?: string;
}

const BADGE_STYLES: Record<string, string> = {
    active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    inactive: 'bg-gray-100 text-gray-600 ring-gray-500/20',
    pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    failed: 'bg-red-50 text-red-700 ring-red-600/20',
};

export default function StatusBadge({ status, label }: StatusBadgeProps) {
    const normalized = status.toLowerCase();
    const classes =
        BADGE_STYLES[normalized] ??
        'bg-slate-100 text-slate-700 ring-slate-500/20';

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${classes}`}
        >
            {label ?? status}
        </span>
    );
}
