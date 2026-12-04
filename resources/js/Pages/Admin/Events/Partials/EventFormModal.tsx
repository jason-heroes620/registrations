import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import LoadingSpinner from '@/Components/LoadingSpinner';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import Editor from '@/Components/editor/editor';
import { EventItem } from '@/types/events';
import { slugify, toDateTimeLocalInput } from '@/utils/formatters';
import { useForm } from '@inertiajs/react';
import { ChangeEvent, FormEventHandler, useEffect, useState } from 'react';

interface EventFormModalProps {
    show: boolean;
    event: EventItem | null;
    onClose: () => void;
}

export default function EventFormModal({
    show,
    event,
    onClose,
}: EventFormModalProps) {
    const isEditing = Boolean(event);
    const [slugEditedManually, setSlugEditedManually] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<{
            _method?: 'PUT';
            name: string;
            slug: string;
            description: string;
            location_name: string;
            location_url: string;
            start_at: string;
            end_at: string;
            status: 'active' | 'inactive';
            price: string;
            image: File | null;
            remove_image: boolean;
        }>({
            name: '',
            slug: '',
            description: '',
            location_name: '',
            location_url: '',
            start_at: '',
            end_at: '',
            status: 'active',
            price: '0.00',
            image: null,
            remove_image: false,
        });

    useEffect(() => {
        if (!show) {
            return;
        }
        clearErrors();

        if (event) {
            setData({
                _method: 'PUT',
                name: event.name,
                slug: event.slug,
                description: event.description ?? '',
                location_name: event.location_name ?? '',
                location_url: event.location_url ?? '',
                start_at: toDateTimeLocalInput(event.start_at),
                end_at: toDateTimeLocalInput(event.end_at),
                status: event.status,
                price: String(event.price ?? '0.00'),
                image: null,
                remove_image: false,
            });
            setSlugEditedManually(true);
            setImagePreview(event.image_url);
        } else {
            reset();
            setData({
                name: '',
                slug: '',
                description: '',
                location_name: '',
                location_url: '',
                start_at: '',
                end_at: '',
                status: 'active',
                price: '0.00',
                image: null,
                remove_image: false,
            });
            setSlugEditedManually(false);
            setImagePreview(null);
        }
    }, [show, event]);

    const handleNameChange = (value: string) => {
        setData((prev) => ({
            ...prev,
            name: value,
            slug: !slugEditedManually ? slugify(value) : prev.slug,
        }));
    };

    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData((prev) => ({
            ...prev,
            image: file,
            remove_image: false,
        }));
        if (file) {
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleRemoveImage = () => {
        setData((prev) => ({
            ...prev,
            image: null,
            remove_image: true,
        }));
        setImagePreview(null);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();

        const targetUrl = event
            ? route('admin.events.update', event.id)
            : route('admin.events.store');

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <Modal show={show} maxWidth="2xl" onClose={onClose}>
            <form onSubmit={handleSubmit} className="p-6">
                <div className="border-b border-gray-200 pb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                        {isEditing ? 'Edit Event' : 'Create Event'}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Configure event details and its public registration URL.
                    </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <InputLabel htmlFor="event_name" value="Name *" />
                        <TextInput
                            id="event_name"
                            value={data.name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            className="mt-1 block w-full"
                            placeholder="e.g. BonBon Pet Carnival 2026"
                            required
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div className="sm:col-span-2">
                        <InputLabel htmlFor="event_slug" value="Slug (Route) *" />
                        <div className="mt-1 flex rounded-md shadow-sm">
                            <span className="inline-flex items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-500">
                                /events/
                            </span>
                            <TextInput
                                id="event_slug"
                                value={data.slug}
                                onChange={(e) => {
                                    setSlugEditedManually(true);
                                    setData('slug', slugify(e.target.value));
                                }}
                                className="block w-full rounded-l-none"
                                placeholder="bonbon-pet-carnival-2026"
                                required
                            />
                        </div>
                        <InputError message={errors.slug} className="mt-1" />
                    </div>

                    <div className="sm:col-span-2">
                        <InputLabel
                            htmlFor="event_description"
                            value="Description"
                        />
                        <Editor
                            placeholder="Brief details about the event..."
                            value={data.description}
                            onChange={(html) =>
                                setData(
                                    'description',
                                    html === '<p><br></p>' ? '' : html,
                                )
                            }
                            className="mt-1 mb-16"
                        />
                        <InputError
                            message={errors.description}
                            className="mt-1"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <InputLabel
                            htmlFor="event_location_name"
                            value="Location Name"
                        />
                        <TextInput
                            id="event_location_name"
                            value={data.location_name}
                            onChange={(e) =>
                                setData('location_name', e.target.value)
                            }
                            className="mt-1 block w-full"
                            placeholder="e.g. Taman Botani Perdana, Kuala Lumpur"
                        />
                        <InputError
                            message={errors.location_name}
                            className="mt-1"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <InputLabel
                            htmlFor="event_location_url"
                            value="Google Maps URL (optional)"
                        />
                        <TextInput
                            id="event_location_url"
                            type="url"
                            value={data.location_url}
                            onChange={(e) =>
                                setData('location_url', e.target.value)
                            }
                            className="mt-1 block w-full"
                            placeholder="https://maps.google.com/?q=..."
                        />
                        <InputError
                            message={errors.location_url}
                            className="mt-1"
                        />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="event_start_at"
                            value="Start Date & Time *"
                        />
                        <TextInput
                            id="event_start_at"
                            type="datetime-local"
                            value={data.start_at}
                            onChange={(e) =>
                                setData('start_at', e.target.value)
                            }
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError
                            message={errors.start_at}
                            className="mt-1"
                        />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="event_end_at"
                            value="End Date & Time *"
                        />
                        <TextInput
                            id="event_end_at"
                            type="datetime-local"
                            value={data.end_at}
                            onChange={(e) => setData('end_at', e.target.value)}
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError message={errors.end_at} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="event_status" value="Status *" />
                        <select
                            id="event_status"
                            value={data.status}
                            onChange={(e) =>
                                setData(
                                    'status',
                                    e.target.value as 'active' | 'inactive',
                                )
                            }
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                        <InputError message={errors.status} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="event_price"
                            value="Price (RM) *"
                        />
                        <TextInput
                            id="event_price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={data.price}
                            onChange={(e) => setData('price', e.target.value)}
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError message={errors.price} className="mt-1" />
                    </div>

                    <div className="sm:col-span-2">
                        <InputLabel
                            htmlFor="event_image"
                            value="Event Image"
                        />
                        <input
                            id="event_image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="mt-1 block w-full text-sm text-gray-600 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        <InputError message={errors.image} className="mt-1" />

                        {imagePreview && (
                            <div className="mt-3 flex items-center gap-4">
                                <img
                                    src={imagePreview}
                                    alt="Event preview"
                                    className="h-20 w-32 rounded-lg border border-gray-200 object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="text-xs font-medium text-red-600 hover:text-red-700"
                                >
                                    Remove image
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t border-gray-200 pt-4">
                    <SecondaryButton onClick={onClose} disabled={processing}>
                        Cancel
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={processing}>
                        {processing && (
                            <LoadingSpinner
                                size="sm"
                                className="me-2 text-white"
                            />
                        )}
                        {isEditing ? 'Save Changes' : 'Create Event'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
