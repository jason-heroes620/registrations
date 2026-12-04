import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import LoadingSpinner from '@/Components/LoadingSpinner';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { PetItem } from '@/types/events';
import { useForm } from '@inertiajs/react';
import { ChangeEvent, FormEventHandler, useMemo, useState } from 'react';

interface RegistrationFormProps {
    submitUrl: string;
    pets: PetItem[];
    submitLabel?: string;
}

export default function RegistrationForm({
    submitUrl,
    pets,
    submitLabel = 'Complete Registration',
}: RegistrationFormProps) {
    const { data, setData, post, processing, progress, errors } = useForm<{
        name: string;
        email: string;
        contact_no: string;
        has_pet: boolean;
        pet_id: string;
        pet_name: string;
        pet_age: string;
        payment_receipt: File | null;
    }>({
        name: '',
        email: '',
        contact_no: '',
        has_pet: false,
        pet_id: '',
        pet_name: '',
        pet_age: '',
        payment_receipt: null,
    });

    const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(
        null,
    );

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

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        //check file size
        if (file && file.size > 2 * 1024 * 1024) {
            // throw new Error('File size must be less than 2 MB');
            alert('File size must be less than 2 MB');
            e.target.value = '';
            return;
        }
        setData('payment_receipt', file);

        if (receiptPreviewUrl) {
            URL.revokeObjectURL(receiptPreviewUrl);
            setReceiptPreviewUrl(null);
        }

        if (file && file.type.startsWith('image/')) {
            setReceiptPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(submitUrl, {
            forceFormData: true,
            preserveScroll: true,
        });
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

            <div>
                <InputLabel
                    htmlFor="reg_payment_receipt"
                    value="Payment Receipt (Image or PDF) *"
                />
                <div className="mt-1.5 flex flex-col gap-3 rounded-lg border border-dashed border-gray-300 bg-white p-4">
                    <input
                        id="reg_payment_receipt"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleFileChange}
                        className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                        required
                    />
                    <p className="text-xs text-gray-500">
                        Accepted formats: JPG, PNG, WEBP, or PDF (max 2 MB).
                    </p>

                    {data.payment_receipt && (
                        <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-gray-50 p-2.5 text-xs text-gray-700">
                            {receiptPreviewUrl && (
                                <img
                                    src={receiptPreviewUrl}
                                    alt="Receipt preview"
                                    className="h-12 w-12 rounded object-cover"
                                />
                            )}
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">
                                    {data.payment_receipt.name}
                                </p>
                                <p className="text-gray-500">
                                    {(
                                        data.payment_receipt.size /
                                        1024 /
                                        1024
                                    ).toFixed(2)}{' '}
                                    MB
                                </p>
                            </div>
                        </div>
                    )}
                </div>
                <InputError
                    message={errors.payment_receipt}
                    className="mt-1.5"
                />
            </div>

            {progress && (
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-600">
                        <span>Uploading receipt...</span>
                        <span>{progress.percentage}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                        <div
                            className="h-full bg-indigo-600 transition-all"
                            style={{ width: `${progress.percentage}%` }}
                        />
                    </div>
                </div>
            )}

            <div className="flex pt-2 w-full md:justify-center">
                <PrimaryButton
                    type="submit"
                    disabled={processing}
                    className="w-full md:w-1/2 justify-center py-3 text-sm"
                >
                    {processing && (
                        <LoadingSpinner
                            size="sm"
                            className="me-2 text-white"
                        />
                    )}
                    {processing ? 'Submitting...' : submitLabel}
                </PrimaryButton>
            </div>
        </form>
    );
}
