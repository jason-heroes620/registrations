import ConfirmModal from '@/Components/ConfirmModal';
import DataTable, { DataTableColumn } from '@/Components/DataTable';
import PrimaryButton from '@/Components/PrimaryButton';
import StatusBadge from '@/Components/StatusBadge';
import { useInertiaLoading } from '@/hooks/useInertiaLoading';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PetFormModal from '@/Pages/Admin/Settings/Partials/PetFormModal';
import { PageProps } from '@/types';
import { PaginatedData, PetItem } from '@/types/events';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface PetFilters {
    search: string;
    sort: string;
    direction: 'asc' | 'desc';
    per_page: number;
}

export default function SettingsIndex({
    pets,
    filters,
}: PageProps<{
    pets: PaginatedData<PetItem>;
    filters: PetFilters;
}>) {
    const loading = useInertiaLoading();
    const [formOpen, setFormOpen] = useState(false);
    const [editingPet, setEditingPet] = useState<PetItem | null>(null);
    const [deletingPet, setDeletingPet] = useState<PetItem | null>(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    const visitWithFilters = (partial: Partial<PetFilters>) => {
        router.get(
            route('admin.settings.index'),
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

    const handleDelete = () => {
        if (!deletingPet) {
            return;
        }
        setDeleteProcessing(true);
        router.delete(route('admin.pets.destroy', deletingPet.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleteProcessing(false);
                setDeletingPet(null);
            },
        });
    };

    const columns: DataTableColumn<PetItem>[] = [
        {
            key: 'name',
            label: 'Pet Name',
            sortable: true,
            render: (pet) => (
                <span className="font-medium text-gray-900">{pet.name}</span>
            ),
        },
        {
            key: 'is_active',
            label: 'Status',
            sortable: true,
            render: (pet) => (
                <StatusBadge status={pet.is_active ? 'active' : 'inactive'} />
            ),
        },
        {
            key: 'registrations_count',
            label: 'Registrations',
            sortable: true,
            render: (pet) => (
                <span className="text-gray-600">
                    {pet.registrations_count ?? 0}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            className: 'text-right whitespace-nowrap',
            headerClassName: 'text-right',
            render: (pet) => (
                <div className="inline-flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setEditingPet(pet);
                            setFormOpen(true);
                        }}
                        className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeletingPet(pet)}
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
                    Settings
                </h2>
            }
        >
            <Head title="Settings - Pets" />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Pet Options
                            </h3>
                            <p className="text-sm text-gray-500">
                                Manage the pet types displayed in the guest
                                registration form dropdown.
                            </p>
                        </div>
                        <PrimaryButton
                            onClick={() => {
                                setEditingPet(null);
                                setFormOpen(true);
                            }}
                        >
                            + Add Pet
                        </PrimaryButton>
                    </div>

                    <DataTable
                        columns={columns}
                        paginated={pets}
                        search={filters.search}
                        searchPlaceholder="Search pets..."
                        onSearch={(value) => visitWithFilters({ search: value })}
                        sort={filters.sort}
                        direction={filters.direction}
                        onSort={handleSort}
                        loading={loading}
                        emptyMessage="No pets configured yet."
                    />
                </div>
            </div>

            <PetFormModal
                show={formOpen}
                pet={editingPet}
                onClose={() => setFormOpen(false)}
            />

            <ConfirmModal
                show={Boolean(deletingPet)}
                title="Delete Pet"
                message={`Are you sure you want to delete "${deletingPet?.name ?? ''}"? Existing registrations will keep their records.`}
                processing={deleteProcessing}
                onConfirm={handleDelete}
                onClose={() => setDeletingPet(null)}
            />
        </AuthenticatedLayout>
    );
}
