import DataTable, { DataTableColumn } from '@/Components/DataTable';
import StatusBadge from '@/Components/StatusBadge';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import {
    EventItem,
    EventRegistrationItem,
    PaginatedData,
} from '@/types/events';
import { formatCurrency } from '@/utils/formatters';
import { Head, Link, router } from '@inertiajs/react';

interface EventUsersFilters {
    event_id: string;
    payment_status: string;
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
            key: 'order',
            label: 'Order',
            render: (row) =>
                row.order_url ? (
                    <Link
                        href={row.order_url}
                        className="inline-flex flex-col text-xs text-indigo-600 hover:underline"
                    >
                        <span className="font-mono font-medium">
                            {row.order_no}
                        </span>
                        {row.order_total !== null && (
                            <span className="text-gray-500">
                                {formatCurrency(row.order_total)}
                            </span>
                        )}
                    </Link>
                ) : (
                    <span className="text-xs text-gray-400">—</span>
                ),
        },
        {
            key: 'actions',
            label: 'Actions',
            className: 'text-right whitespace-nowrap',
            headerClassName: 'text-right',
            render: (row) =>
                row.order_url ? (
                    <Link
                        href={row.order_url}
                        className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                    >
                        View Order
                    </Link>
                ) : (
                    <span className="text-xs text-gray-400">—</span>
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
                            Review registered users and the payment status of
                            their orders.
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
                            <div className="flex flex-wrap items-center gap-2">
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

                                <label
                                    htmlFor="payment-status-selector"
                                    className="ml-2 text-xs font-medium uppercase tracking-wider text-gray-500"
                                >
                                    Payment:
                                </label>
                                <select
                                    id="payment-status-selector"
                                    value={filters.payment_status}
                                    onChange={(e) =>
                                        visitWithFilters({
                                            payment_status: e.target.value,
                                        })
                                    }
                                    className="rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="all">All Statuses</option>
                                    <option value="paid">Paid</option>
                                    <option value="pending">Pending</option>
                                </select>

                                <a
                                    href={route('admin.event-users.export', {
                                        ...filters,
                                    })}
                                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                                >
                                    Export CSV
                                </a>
                            </div>
                        }
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
