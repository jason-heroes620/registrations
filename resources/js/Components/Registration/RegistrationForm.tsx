import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import LoadingSpinner from '@/Components/LoadingSpinner';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { PetItem } from '@/types/events';
import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';
import Checkbox from '@/Components/Checkbox';

interface RegistrationFormProps {
    submitUrl: string;
    pets: PetItem[];
    submitLabel?: string;
}

export default function RegistrationForm({
    submitUrl,
    pets,
    submitLabel = 'Make Payment',
}: RegistrationFormProps) {
    const { data, setData, post, processing, errors } = useForm<{
        name: string;
        email: string;
        contact_no: string;
        has_pet: boolean;
        pet_id: string;
        pet_name: string;
        pet_age: string;
    }>({
        name: '',
        email: '',
        contact_no: '',
        has_pet: false,
        pet_id: '',
        pet_name: '',
        pet_age: '',
    });

    const duplicateError = (errors as Record<string, string | undefined>)
        .duplicate;

    const showPetNameField = useMemo(
        () => data.has_pet && data.pet_id !== '',
        [data.has_pet, data.pet_id],
    );

    const handleHasPetChange = (hasPet: boolean) => {
        setData((prev) => ({
            ...prev,
            has_pet: hasPet,
            pet_id: hasPet ? prev.pet_id : '',
            pet_name: hasPet ? prev.pet_name : '',
            pet_age: hasPet ? prev.pet_age : '',
        }));
    };

    const handlePetChange = (petId: string) => {
        setData((prev) => ({
            ...prev,
            pet_id: petId,
            pet_name: petId === '' ? '' : prev.pet_name,
            pet_age: petId === '' ? '' : prev.pet_age,
        }));
    };

    const [term, setTerm] = useState(false);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(submitUrl, { preserveScroll: true });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {duplicateError && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
                >
                    {duplicateError}
                </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <InputLabel htmlFor="reg_name" value="Name *" />
                    <TextInput
                        id="reg_name"
                        type="text"
                        value={data.name}
                        maxLength={255}
                        onChange={(e) => setData('name', e.target.value)}
                        className="mt-1 block w-full"
                        placeholder="Enter your full name"
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="reg_email" value="Email *" />
                    <TextInput
                        id="reg_email"
                        type="email"
                        value={data.email}
                        maxLength={255}
                        onChange={(e) => setData('email', e.target.value)}
                        className="mt-1 block w-full"
                        placeholder="you@example.com"
                        required
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="reg_contact_no" value="Contact No. *" />
                    <TextInput
                        id="reg_contact_no"
                        type="tel"
                        value={data.contact_no}
                        maxLength={20}
                        onChange={(e) => setData('contact_no', e.target.value)}
                        className="mt-1 block w-full"
                        placeholder="e.g. 0123456789"
                        required
                    />
                    <InputError
                        message={errors.contact_no}
                        className="mt-1.5"
                    />
                </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-gray-50/70 p-4 space-y-4">
                <div>
                    <InputLabel value="Do you have a Pet?" />
                    <div className="mt-2 flex items-center gap-6">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                            <input
                                type="radio"
                                name="has_pet"
                                checked={!data.has_pet}
                                onChange={() => handleHasPetChange(false)}
                                className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>No</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                            <input
                                type="radio"
                                name="has_pet"
                                checked={data.has_pet}
                                onChange={() => handleHasPetChange(true)}
                                className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>Yes</span>
                        </label>
                    </div>
                    <InputError message={errors.has_pet} className="mt-1.5" />
                </div>

                {data.has_pet && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="reg_pet_id" value="Your Pet *" />
                            <select
                                id="reg_pet_id"
                                value={data.pet_id}
                                onChange={(e) =>
                                    handlePetChange(e.target.value)
                                }
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                required={data.has_pet}
                            >
                                <option value="">Select a pet...</option>
                                {pets.map((pet) => (
                                    <option key={pet.id} value={pet.id}>
                                        {pet.name}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                message={errors.pet_id}
                                className="mt-1.5"
                            />
                        </div>

                        {showPetNameField && (
                            <div className="flex flex-col gap-4">
                                <div>
                                    <InputLabel
                                        htmlFor="reg_pet_name"
                                        value="Your Pet's Name"
                                    />
                                    <TextInput
                                        id="reg_pet_name"
                                        type="text"
                                        value={data.pet_name}
                                        maxLength={255}
                                        onChange={(e) =>
                                            setData('pet_name', e.target.value)
                                        }
                                        className="mt-1 block w-full"
                                        placeholder="Enter your pet's name"
                                    />
                                    <InputError
                                        message={errors.pet_name}
                                        className="mt-1.5"
                                    />
                                </div>
                                <div>
                                    <InputLabel
                                        htmlFor="reg_pet_age"
                                        value="Your Pet's Age"
                                    />
                                    <TextInput
                                        id="reg_pet_age"
                                        type="text"
                                        value={data.pet_age}
                                        maxLength={50}
                                        onChange={(e) =>
                                            setData('pet_age', e.target.value)
                                        }
                                        className="mt-1 block w-full"
                                        placeholder="Enter your pet's age (e.g. 6 months, 1 year)"
                                    />
                                    <InputError
                                        message={errors.pet_age}
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2">
                <Checkbox
                    id="reg_terms"
                    onChange={() => setTerm(!term)}
                    className="block"
                />
                <span className="text-sm text-gray-600">I agree to the <Link href="/legal/terms" target="_blank" className="text-indigo-500 underline italic">terms and conditions</Link></span>
            </div>

            <div className="flex pt-2 w-full md:justify-center">
                <PrimaryButton
                    type="submit"
                    disabled={processing || !term}
                    className="w-full md:w-1/3 justify-center py-4 text-sm font-bold"
                >
                    {processing && (
                        <LoadingSpinner size="sm" className="me-2 text-white animate-spin" />
                    )}
                    {processing ? 'Submitting...' : submitLabel}
                </PrimaryButton>
            </div>
        </form>
    );
}
