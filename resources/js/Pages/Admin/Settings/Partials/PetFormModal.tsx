import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import LoadingSpinner from '@/Components/LoadingSpinner';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { PetItem } from '@/types/events';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect } from 'react';

interface PetFormModalProps {
    show: boolean;
    pet: PetItem | null;
    onClose: () => void;
}

export default function PetFormModal({ show, pet, onClose }: PetFormModalProps) {
    const isEditing = Boolean(pet);

    const { data, setData, post, put, processing, errors, clearErrors } =
        useForm({
            name: '',
            is_active: true,
        });

    useEffect(() => {
        if (!show) {
            return;
        }
        clearErrors();

        if (pet) {
            setData({
                name: pet.name,
                is_active: pet.is_active,
            });
        } else {
            setData({
                name: '',
                is_active: true,
            });
        }
    }, [show, pet]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();

        if (pet) {
            put(route('admin.pets.update', pet.id), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
            return;
        }

        post(route('admin.pets.store'), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <Modal show={show} maxWidth="md" onClose={onClose}>
            <form onSubmit={handleSubmit} className="p-6">
                <h3 className="text-lg font-semibold text-gray-900">
                    {isEditing ? 'Edit Pet' : 'Add Pet'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Configure pet options shown on the guest registration form.
                </p>

                <div className="mt-5 space-y-4">
                    <div>
                        <InputLabel htmlFor="pet_name" value="Pet Type Name *" />
                        <TextInput
                            id="pet_name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="mt-1 block w-full"
                            placeholder="e.g. Dog, Cat, Rabbit"
                            required
                            isFocused
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <label className="flex items-center gap-2">
                        <Checkbox
                            checked={data.is_active}
                            onChange={(e) =>
                                setData('is_active', e.target.checked)
                            }
                        />
                        <span className="text-sm text-gray-700">
                            Active (available in registration dropdown)
                        </span>
                    </label>
                </div>

                <div className="mt-6 flex justify-end gap-3">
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
                        {isEditing ? 'Save Changes' : 'Add Pet'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
