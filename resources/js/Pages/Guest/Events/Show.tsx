import { ExpandableText } from '@/Components/ExpandableText';
import RegistrationForm from '@/Components/Registration/RegistrationForm';
import { PageProps } from '@/types';
import { EventItem, PetItem } from '@/types/events';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Head } from '@inertiajs/react';
import { MapPin } from 'lucide-react';

export default function GuestEventShow({
    event,
    pets,
}: PageProps<{
    event: EventItem;
    pets: PetItem[];
}>) {
    return (
        <div className="min-h-screen bg-gray-50">
            <Head title={event.name} />

            {/* Default header image (replace later) */}
            <div className="w-full overflow-hidden bg-gradient-to-r from-red-500 to-red-900">
                <img
                    src="/images/BonBon-Logo.png"
                    alt={`${event.name} header`}
                    className="mx-auto max-h-40 max-w-6xl object-cover py-4"
                />
            </div>

            <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                {/* Event details + Event image */}
                <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    {event.image_url && (
                        <div className="border-b border-gray-200 bg-gray-100">
                            <img
                                src={event.image_url}
                                alt={event.name}
                                className="max-h-96 w-full object-contain"
                            />
                        </div>
                    )}

                    <div className="space-y-4 p-6 sm:p-8">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                                {event.name}
                            </h1>
                            <span className="inline-flex items-center rounded-full bg-indigo-50 px-4 py-1.5 text-lg font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                                {formatCurrency(event.price)}
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                                <svg
                                    className="h-4 w-4 text-indigo-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2}
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
                                    />
                                </svg>
                                <span>
                                    <strong>Starts:</strong>{' '}
                                    {formatDateTime(event.start_at)}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg
                                    className="h-4 w-4 text-indigo-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2}
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                <span>
                                    <strong>Ends:</strong>{' '}
                                    {formatDateTime(event.end_at)}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center flex-row gap-2">
                            <MapPin className="h-4 w-4 text-indigo-500" />
                            <span className="text-sm text-gray-600">
                                <a href={event.location_url || ''} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline">{`${event.location_name}`}</a>
                            </span>
                        </div>

                        {event.description && (
                           
                            <ExpandableText
                                htmlContent={event.description}
                                maxLines={3}
                                showMoreLabel="Read more"
                                showLessLabel="Read less"
                            />
                        )}
                    </div>
                </section>

                {/* Reusable Registration Form */}
                <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-6 border-b border-gray-200 pb-4">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Event Registration
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Complete the form below, then continue to our secure
                            online payment page to confirm your spot.
                        </p>
                    </div>

                    <RegistrationForm
                        submitUrl={route('events.register', event.slug)}
                        pets={pets}
                    />
                </section>

                {/* Online payment guidance */}
                {/* <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                    <h3 className="text-base font-semibold text-gray-900">
                        How payment works
                    </h3>
                    <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-gray-600">
                        <li>
                            Submit the registration form with your details.
                        </li>
                        <li>
                            You&apos;ll be redirected to our secure payment
                            gateway (iPay88) to complete payment of{' '}
                            <span className="font-medium text-gray-900">
                                {formatCurrency(event.price)}
                            </span>
                            .
                        </li>
                        <li>
                            Once payment is successful, your registration is
                            confirmed and a confirmation email is sent to you.
                        </li>
                    </ol>
                </section> */}
            </main>
        </div>
    );
}
