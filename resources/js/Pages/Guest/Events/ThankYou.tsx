import StatusBadge from '@/Components/StatusBadge';
import { PageProps } from '@/types';
import { EventItem } from '@/types/events';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Head, Link } from '@inertiajs/react';

interface ThankYouRegistration {
    id: number;
    name: string;
    email: string;
    contact_no: string;
    has_pet: boolean;
    pet_type: string | null;
    pet_name: string | null;
    pet_age: string | null;
    payment_status: string;
}

interface ThankYouOrder {
    order_no: string;
    total_price: number | string;
    is_paid: boolean;
    pay_url: string;
}

export const trackInitiateCheckout = (event: EventItem) => {
  // Optional chaining ensures it won't crash if ad-blockers block the pixel
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'InitiateCheckout', {
      content_ids: [event.slug],
      content_name: event.name,
      content_type: 'product',
      num_items: 1,
      value: Number(event.price), // Ensures it's a number, as Meta requires
      currency: 'MYR',
    });
  } else {
    console.warn('Meta Pixel (fbq) is not loaded or is blocked.');
  }
};

export default function GuestEventThankYou({
    event,
    registration,
    order,
}: PageProps<{
    event: EventItem;
    registration: ThankYouRegistration | null;
    order: ThankYouOrder | null;
}>) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12">
            <Head title={`Thank You - ${event.name}`} />

            <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <svg
                        className="h-9 w-9"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.5 12.75l6 6 9-13.5"
                        />
                    </svg>
                </div>

                <h1 className="mt-5 text-2xl font-bold text-gray-900">
                    Thank You for Registering!
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    Your registration for{' '}
                    <span className="font-semibold text-gray-900">
                        {event.name}
                    </span>{' '}
                    has been received.
                </p>
                <p className="mt-2 text-sm text-gray-500">
                    A confirmation
                    letter will be sent once your payment is confirmed.
                </p>

                {registration && order && !order.is_paid && (
                    <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-5">
                        <p className="text-sm font-medium text-indigo-900">
                            Complete your payment to confirm your spot.
                        </p>
                        <p className="mt-1 text-sm text-indigo-700">
                            Amount due: {formatCurrency(order.total_price)}
                        </p>
                        <a
                            href={order.pay_url}
                            onClick={() => trackInitiateCheckout(event)}
                            className="mt-4 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                        >
                            Proceed to Payment
                        </a>
                    </div>
                )}

                {registration && order && order.is_paid && (
                    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm font-medium text-emerald-800">
                        Payment received. Your registration is confirmed.
                    </div>
                )}

                <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-5 text-left text-sm">
                    {registration && order && (
                        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                            <span className="font-medium text-gray-500">
                                Payment Status
                            </span>
                            <StatusBadge
                                status={
                                    order.is_paid
                                        ? 'paid'
                                        : registration.payment_status
                                }
                                label={order.is_paid ? 'Paid' : 'Pending'}
                            />
                        </div>
                    )}

                    <dl className="mt-3 space-y-2">
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">Event</dt>
                            <dd className="text-right font-medium text-gray-900">
                                {event.name}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">Date</dt>
                            <dd className="text-right text-gray-800">
                                {formatDateTime(event.start_at)}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">Fee</dt>
                            <dd className="text-right font-medium text-gray-900">
                                {formatCurrency(event.price)}
                            </dd>
                        </div>
                        {order && (
                            <div className="flex justify-between gap-4">
                                <dt className="text-gray-500">Order No.</dt>
                                <dd className="text-right font-mono text-xs text-gray-800">
                                    {order.order_no}
                                </dd>
                            </div>
                        )}

                        {registration && (
                            <>
                                <div className="my-2 border-t border-gray-200" />
                                <div className="flex justify-between gap-4">
                                    <dt className="text-gray-500">Name</dt>
                                    <dd className="text-right font-medium text-gray-900">
                                        {registration.name}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-gray-500">Email</dt>
                                    <dd className="text-right text-gray-800">
                                        {registration.email}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-gray-500">
                                        Contact No.
                                    </dt>
                                    <dd className="text-right text-gray-800">
                                        {registration.contact_no}
                                    </dd>
                                </div>
                                {registration.has_pet && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-gray-500">Pet</dt>
                                        <dd className="text-right text-gray-800">
                                            {registration.pet_type}
                                            {registration.pet_name
                                                ? ` — ${registration.pet_name}`
                                                : ''}
                                            {registration.pet_age
                                                ? ` — ${registration.pet_age}`
                                                : ''}
                                        </dd>
                                    </div>
                                )}
                            </>
                        )}
                    </dl>
                </div>

                <div className="mt-6">
                    <Link
                        href={route('events.show', event.slug)}
                        className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                    >
                        Back to Event Page
                    </Link>
                </div>
            </div>
        </div>
    );
}
