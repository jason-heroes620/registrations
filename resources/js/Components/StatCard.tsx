import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';

interface StatCardProps {
    title: string;
    value: number | string;
    icon: ReactNode;
    description?: string;
    href?: string;
    accentClass?: string;
}

export default function StatCard({
    title,
    value,
    icon,
    description,
    href,
    accentClass = 'bg-indigo-50 text-indigo-600',
}: StatCardProps) {
    const content = (
        <div className="flex items-start justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
                    {value}
                </p>
                {description && (
                    <p className="mt-1 text-xs text-gray-500">{description}</p>
                )}
            </div>
            <div className={`rounded-lg p-3 ${accentClass}`}>{icon}</div>
        </div>
    );

    if (href) {
        return (
            <Link href={href} className="block focus:outline-none">
                {content}
            </Link>
        );
    }

    return content;
}
