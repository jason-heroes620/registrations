import ConfirmModal from '@/Components/ConfirmModal';
import DataTable, { DataTableColumn } from '@/Components/DataTable';
import PrimaryButton from '@/Components/PrimaryButton';
import StatusBadge from '@/Components/StatusBadge';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import EventFormModal from '@/Pages/Admin/Events/Partials/EventFormModal';
import { PageProps } from '@/types';
import { EventItem, PaginatedData } from '@/types/events';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface EventFilters {
    search: string;
    status: string;
    sort: string;
    direction: 'asc' | 'desc';
    per_page: number;
}

export default function EventsIndex({
    events,
    filters,
}: PageProps<{
    events: PaginatedData<EventItem>;
    filters: EventFilters;
}>) {
    const loading = useInertiaLoading();
    const [formOpen, setFormOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
    const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    const visitWithFilters = (partial: Partial<EventFilters>) => {
        router.get(
            route('admin.events.index'),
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

    const openCreateModal = () => {
        setEditingEvent(null);
        setFormOpen(true);
    };

    const openEditModal = (event: EventItem) => {
        setEditingEvent(event);
        setFormOpen(true);
    };

    const handleDelete = () => {
        if (!deletingEvent) {
            return;
        }
        setDeleteProcessing(true);
        router.delete(route('admin.events.destroy', deletingEvent.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleteProcessing(false);
                setDeletingEvent(null);
            },
        });
    };

    const columns: DataTableColumn<EventItem>[] = [
        {
            key: 'name',
            label: 'Event',
            sortable: true,
            render: (event) => (
                <div className="flex items-center gap-3">
                    {event.image_url ? (
                        <img
                            src={event.image_url}
                            alt={event.name}
                            className="h-10 w-14 shrink-0 rounded-md border border-gray-200 object-cover"
                        />
                    ) : (
                        <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-100 text-[10px] font-medium text-gray-400">
                            No Img
                        </div>
                    )}
                    <div className="min-w-0">
                        <p className="font-medium text-gray-900">
                            {event.name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                            /events/{event.slug}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            key: 'start_at',
            label: 'Schedule',
            sortable: true,
            render: (event) => (
                <div className="text-xs text-gray-600">
                    <div>{formatDateTime(event.start_at)}</div>
                    <div className="text-gray-400">
                        to {formatDateTime(event.end_at)}
                    </div>
                </div>
            ),
        },
        {
            key: 'price',
            label: 'Price',
            sortable: true,
            render: (event) => (
                <span className="font-medium text-gray-900">
                    {formatCurrency(event.price)}
                </span>
            ),
        },
        {
            key: 'registrations_count',
            label: 'Users',
            sortable: true,
            render: (event) => (
                <Link
                    href={route('admin.event-users.index', {
                        event_id: event.id,
                        payment_status: 'paid',
                    })}
                    className="font-medium text-indigo-600 hover:underline"
                >
                    {event.registrations_count ?? 0}
                </Link>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (event) => <StatusBadge status={event.status} />,
        },
        {
            key: 'actions',
            label: 'Actions',
            className: 'text-right whitespace-nowrap',
            headerClassName: 'text-right',
            render: (event) => (
                <div className="inline-flex items-center gap-2">
                    {event.status === 'active' && (
                        <a
                            href={route('events.show', event.slug)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        >
                            View
                        </a>
                    )}
                    <button
                        type="button"
                        onClick={() => openEditModal(event)}
                        className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeletingEvent(event)}
                        className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                    >
                        Delete
                    </button>
                </div>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Events
                </h2>
            }
        >
            <Head title="Events" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Manage Events
                            </h3>
                            <p className="text-sm text-gray-500">
                                Create, update, and publish event registration
                                pages.
                            </p>
                        </div>
                        <PrimaryButton onClick={openCreateModal}>
                            + Create Event
                        </PrimaryButton>
                    </div>

                    <DataTable
                        columns={columns}
                        paginated={events}
                        search={filters.search}
                        searchPlaceholder="Search events by name or slug..."
                        onSearch={(value) => visitWithFilters({ search: value })}
                        sort={filters.sort}
                        direction={filters.direction}
                        onSort={handleSort}
                        loading={loading}
                        emptyMessage="No events found. Create your first event to get started."
                        toolbar={
                            <select
                                aria-label="Filter by status"
                                value={filters.status}
                                onChange={(e) =>
                                    visitWithFilters({ status: e.target.value })
                                }
                                className="rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="all">All Statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        }
                    />
                </div>
            </div>

            <EventFormModal
                show={formOpen}
                event={editingEvent}
                onClose={() => setFormOpen(false)}
            />

            <ConfirmModal
                show={Boolean(deletingEvent)}
                title="Delete Event"
                message={`Are you sure you want to delete "${deletingEvent?.name ?? ''}"? All associated registrations will also be removed.`}
                processing={deleteProcessing}
                onConfirm={handleDelete}
                onClose={() => setDeletingEvent(null)}
            />
        </AuthenticatedLayout>
    );
}
