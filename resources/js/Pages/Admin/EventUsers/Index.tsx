import DataTable, { DataTableColumn } from '@/Components/DataTable';
import ReceiptPreviewModal from '@/Components/ReceiptPreviewModal';
import StatusBadge from '@/Components/StatusBadge';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import {
    EventItem,
    EventRegistrationItem,
    PaginatedData,
} from '@/types/events';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface EventUsersFilters {
    event_id: string;
    search: string;
    sort: string;
    direction: 'asc' | 'desc';
    per_page: number;
}

export default function EventUsersIndex({
    events,
    registrations,
    filters,
}: PageProps<{
    events: Pick<EventItem, 'id' | 'name' | 'slug' | 'status'>[];
    registrations: PaginatedData<EventRegistrationItem>;
    filters: EventUsersFilters;
}>) {
    const loading = useInertiaLoading();
    const [selectedReceipt, setSelectedReceipt] =
        useState<EventRegistrationItem | null>(null);

    const visitWithFilters = (partial: Partial<EventUsersFilters>) => {
        router.get(
            route('admin.event-users.index'),
            {
                ...filters,
                ...partial,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleSort = (column: string) => {
        const nextDirection =
            filters.sort === column && filters.direction === 'asc'
                ? 'desc'
                : 'asc';
        visitWithFilters({ sort: column, direction: nextDirection });
    };

    const columns: DataTableColumn<EventRegistrationItem>[] = [
        {
            key: 'name',
            label: 'Name',
            sortable: true,
            render: (row) => (
                <div>
                    <p className="font-medium text-gray-900">{row.name}</p>
                    {filters.event_id === 'all' && row.event && (
                        <p className="text-xs text-gray-500">
                            {row.event.name}
                        </p>
                    )}
                    {row.has_pet && (
                        <p className="mt-0.5 text-xs text-indigo-600">
                            Pet: {row.pet?.name ?? 'Pet'}
                            {row.pet_name ? ` (${row.pet_name})` : ''}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: 'email',
            label: 'Email',
            sortable: true,
            render: (row) => <span className="text-gray-700">{row.email}</span>,
        },
        {
            key: 'contact_no',
            label: 'Contact',
            sortable: true,
            render: (row) => (
                <span className="font-mono text-xs text-gray-700">
                    {row.contact_no}
                </span>
            ),
        },
        {
            key: 'payment_status',
            label: 'Payment Status',
            sortable: true,
            render: (row) => <StatusBadge status={row.payment_status} />,
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (row) =>
                row.payment_status === 'pending' ? (
                    <button
                        type="button"
                        onClick={() =>
                        {
                            if(confirm('Confirm payment received?')) {
                                router.patch(
                                route(
                                    'admin.registrations.verify-payment',
                                    row.id,
                                ),
                                {},
                                { preserveScroll: true },
                            )
                            }
                        }
                        
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
                    >
                        Verify Payment
                    </button>
                ) : (
                    <span className="text-xs text-gray-400">—</span>
                ),
        },
        {
            key: 'payment_reference',
            label: 'Payment Reference',
            render: (row) => (
                <button
                    type="button"
                    onClick={() => setSelectedReceipt(row)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                >
                    <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                        />
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                    </svg>
                    <span>View Receipt</span>
                </button>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Event Users
                </h2>
            }
        >
            <Head title="Event Users" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            Registrations
                        </h3>
                        <p className="text-sm text-gray-500">
                            Select an event to review registered users and their
                            payment receipts.
                        </p>
                    </div>

                    <DataTable
                        columns={columns}
                        paginated={registrations}
                        search={filters.search}
                        searchPlaceholder="Search by name, email, or contact..."
                        onSearch={(value) => visitWithFilters({ search: value })}
                        sort={filters.sort}
                        direction={filters.direction}
                        onSort={handleSort}
                        loading={loading}
                        emptyMessage="No registrations found for the selected filter."
                        toolbar={
                            <div className="flex items-center gap-2">
                                <label
                                    htmlFor="event-selector"
                                    className="text-xs font-medium uppercase tracking-wider text-gray-500"
                                >
                                    Event:
                                </label>
                                <select
                                    id="event-selector"
                                    value={filters.event_id}
                                    onChange={(e) =>
                                        visitWithFilters({
                                            event_id: e.target.value,
                                        })
                                    }
                                    className="rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="all">All Events</option>
                                    {events.map((event) => (
                                        <option key={event.id} value={event.id}>
                                            {event.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        }
                    />
                </div>
            </div>

            <ReceiptPreviewModal
                registration={selectedReceipt}
                onClose={() => setSelectedReceipt(null)}
            />
        </AuthenticatedLayout>
    );
}
