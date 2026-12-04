import StatusBadge from '@/Components/StatusBadge';
import { EventItem } from '@/types/events';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { Link } from '@inertiajs/react';
import DOMPurify from 'dompurify';
import parse from 'html-react-parser';

interface EventCardProps {
    event: EventItem;
    variant?: 'upcoming' | 'past';
}

const FALLBACK_IMAGE = '/images/event-default-header.svg';

/**
 * Prefer the stored Google Maps link, otherwise fall back to a Maps search
 * built from the location name so it is always a working, shareable link.
 */
function resolveLocationHref(event: EventItem): string | null {
    if (!event.location_name) {
        return null;
    }

    return (
        event.location_url ??
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            event.location_name,
        )}`
    );
}

const CalendarIcon = () => (
    <svg
        className="mt-0.5 h-4 w-4 shrink-0 text-brand"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.75}
        stroke="currentColor"
        aria-hidden="true"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
        />
    </svg>
);

const LocationIcon = () => (
    <svg
        className="mt-0.5 h-4 w-4 shrink-0 text-brand"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.75}
        stroke="currentColor"
        aria-hidden="true"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
        />
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
        />
    </svg>
);

export default function EventCard({
    event,
    variant = 'upcoming',
}: EventCardProps) {
    if (variant === 'past') {
        return (
            <article className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md">
                <div className="aspect-[16/10] overflow-hidden bg-gray-100">
                    <img
                        src={event.image_url ?? FALLBACK_IMAGE}
                        alt={event.name}
                        loading="lazy"
                        className="h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                    />
                </div>
                <div className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900">
                        {event.name}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        {formatDate(event.start_at)}
                    </p>
                </div>
            </article>
        );
    }

    const isUpcoming = new Date(event.start_at).getTime() > Date.now();
    const locationHref = resolveLocationHref(event);
    const eventUrl = route('events.show', event.slug);

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-lg">
            <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                <img
                    src={event.image_url ?? FALLBACK_IMAGE}
                    alt={event.name}
                    loading="lazy"
                    className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                />
                {isUpcoming && (
                    <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white shadow-sm">
                        Upcoming
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <StatusBadge
                        status={event.status}
                        label="Open for Registration"
                    />
                    <span className="text-sm font-semibold text-gray-900">
                        {formatCurrency(event.price)}
                    </span>
                </div>

                <h3 className="mt-3 text-lg font-bold tracking-tight text-gray-900">
                    <Link
                        href={eventUrl}
                        className="rounded-sm transition-colors hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                        {event.name}
                    </Link>
                </h3>

                <div className="mt-3 space-y-2 text-sm text-gray-600">
                    <div className="flex items-start gap-2">
                        <CalendarIcon />
                        <span>{formatDateTime(event.start_at)}</span>
                    </div>
                    {locationHref && (
                        <div className="flex items-start gap-2">
                            <LocationIcon />
                            <a
                                href={locationHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-sm underline-offset-2 transition-colors hover:text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                            >
                                {event.location_name}
                            </a>
                        </div>
                    )}
                </div>

                

                <div className="mt-auto pt-5">
                    <Link
                        href={eventUrl}
                        className="inline-flex w-full items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        Register
                    </Link>
                </div>
            </div>
        </article>
    );
}
