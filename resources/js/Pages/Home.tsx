import ButtonLink from '@/Components/Landing/ButtonLink';
import EventCard from '@/Components/Landing/EventCard';
import PastEventsGallery, {
    PastEventImage,
} from '@/Components/Landing/PastEventsGallery';
import SectionHeading from '@/Components/Landing/SectionHeading';
import PublicLayout from '@/Layouts/PublicLayout';
import { PageProps } from '@/types';
import { EventItem } from '@/types/events';
import { Head } from '@inertiajs/react';
import { ReactNode } from 'react';

type HomeProps = {
    canLogin: boolean;
    canRegister: boolean;
    upcomingEvents: EventItem[];
};

const FEATURES: { title: string; description: string; icon: ReactNode }[] = [
    {
        title: 'Pet-Friendly Events',
        description:
            'Carnivals, fun runs and playdates where every pet is welcome.',
        icon: (
            <svg
                className="h-6 w-6"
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
        ),
    },
    {
        title: 'Workshops',
        description:
            'Hands-on sessions on training, grooming and pet nutrition.',
        icon: (
            <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.75}
                stroke="currentColor"
                aria-hidden="true"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"
                />
            </svg>
        ),
    },
    {
        title: 'Meetups',
        description:
            'Casual gatherings to help pet parents connect and share stories.',
        icon: (
            <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.75}
                stroke="currentColor"
                aria-hidden="true"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                />
            </svg>
        ),
    },
    {
        title: 'Community Activities',
        description:
            'Adoption drives, charity walks and community give-back programmes.',
        icon: (
            <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.75}
                stroke="currentColor"
                aria-hidden="true"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
            </svg>
        ),
    },
];

// Static past-event photos. Fill in `name` / `location_name` to show a caption
// overlay on each slide.
const PAST_EVENT_IMAGES: PastEventImage[] = [
    { image_url: '/images/past-events/1.png', name: '', location_name: '' },
    { image_url: '/images/past-events/2.png', name: '', location_name: '' },
    { image_url: '/images/past-events/3.png', name: '', location_name: '' },
    { image_url: '/images/past-events/4.png', name: '', location_name: '' },
];

function EmptyState({ message }: { message: string }) {
    return (
        <div className="mt-12 rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-6 py-16 text-center">
            <p className="text-sm text-gray-500">{message}</p>
        </div>
    );
}

export default function Home({
    canLogin,
    canRegister,
    upcomingEvents,
}: PageProps<HomeProps>) {
    return (
        <PublicLayout canLogin={canLogin} canRegister={canRegister}>
            <Head title="Building Malaysia's Pet Community" />

            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 to-white">
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-14">
                    <div className="max-w-xl">
                        <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand ring-1 ring-inset ring-brand/20">
                            Malaysia's Pet Community
                        </span>
                        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                            Building Malaysia's Pet Community
                        </h1>
                        <p className="mt-5 text-lg leading-relaxed text-gray-600">
                            Discover pet-friendly events, connect with pet
                            lovers, and create unforgettable experiences with
                            your furry friends.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <ButtonLink href="#events">Explore Events</ButtonLink>
                            <ButtonLink href="#past-events" variant="secondary">
                                View Past Events
                            </ButtonLink>
                        </div>
                    </div>

                    <div className="relative">
                        <div
                            className="absolute -inset-6 rounded-[2.5rem] bg-brand-100/50 blur-3xl"
                            aria-hidden="true"
                        />
                        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-gray-100 shadow-xl">
                            {/* Fallback shown if the hero image is missing. */}
                            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-red-500 to-red-900">
                                <img
                                    src="/images/BonBon-Logo.png"
                                    alt=""
                                    className="h-28 w-28 opacity-90"
                                />
                            </div>
                            <img
                                src="/images/hero.png"
                                alt="Pet lovers and their furry friends enjoying a BonBon community event"
                                className="relative h-full w-full object-cover"
                                onError={(event) => {
                                    event.currentTarget.style.display = 'none';
                                }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Active Events */}
            <section
                id="events"
                className="scroll-mt-24 bg-white py-16 sm:py-20 lg:py-10"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading
                        eyebrow="Upcoming"
                        title="Active Events"
                        subtitle="Browse events that are open for registration right now and reserve your spot."
                    />

                    {upcomingEvents.length > 0 ? (
                        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                            {upcomingEvents.map((event) => (
                                <EventCard
                                    key={event.id}
                                    event={event}
                                    variant="upcoming"
                                />
                            ))}
                        </div>
                    ) : (
                        <EmptyState message="No upcoming events right now. Check back soon for new adventures." />
                    )}
                </div>
            </section>

            {/* About BonBon */}
            <section
                id="about"
                className="scroll-mt-24 bg-gray-50 py-16 sm:py-20 lg:py-10"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading
                        eyebrow="About BonBon"
                        title="More than just events"
                        subtitle="We bring together pet lovers through fun, educational, and pet-friendly events that strengthen the community."
                    />

                    <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {FEATURES.map((feature) => (
                            <div
                                key={feature.title}
                                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
                            >
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand">
                                    {feature.icon}
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-gray-900">
                                    {feature.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Past Events */}
            <section
                id="past-events"
                className="scroll-mt-24 bg-white py-16 sm:py-20 lg:py-10"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading
                        eyebrow="Looking Back"
                        title="Past Events"
                        subtitle="A look at the moments our community has shared together."
                    />
                </div>

                <PastEventsGallery items={PAST_EVENT_IMAGES} className="mt-12" />
            </section>

            {/* Call To Action */}
            <section className="bg-white pb-16 sm:pb-20 lg:pb-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-800 px-6 py-14 text-center shadow-xl sm:px-12 sm:py-20">
                        <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
                            Ready to Join the Next Pet Adventure?
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-base text-white/80">
                            Grab your furry friend and be part of Malaysia's
                            fastest-growing pet community.
                        </p>
                        <div className="mt-8 flex justify-center">
                            <ButtonLink href="#events" variant="inverse">
                                Browse Events
                            </ButtonLink>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
