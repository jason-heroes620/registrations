import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import LoadingSpinner from '@/Components/LoadingSpinner';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

const MAIL_TYPES = [
    {
        value: 'new_registration',
        label: 'New Registration (admin notification)',
    },
    {
        value: 'registration_received',
        label: 'Registration Received (guest thank-you)',
    },
    {
        value: 'payment_confirmed',
        label: 'Payment Confirmed (guest confirmation)',
    },
];

export default function TestEmailsIndex({
    auth,
}: PageProps) {
    const { data, setData, post, processing, errors } = useForm({
        mail_type: 'new_registration',
        email: auth.user.email ?? '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('admin.test-emails.send'), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Test Email
                </h2>
            }
        >
            <Head title="Test Email" />

            <div className="py-8">
                <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="text-lg font-semibold text-gray-900">
                            Send a test email
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Trigger any of the registration emails with sample
                            data to preview the template. The email is sent
                            immediately using the configured mailer.
                        </p>

                        <form onSubmit={submit} className="mt-6 space-y-5">
                            <div>
                                <InputLabel
                                    htmlFor="mail_type"
                                    value="Email type *"
                                />
                                <select
                                    id="mail_type"
                                    value={data.mail_type}
                                    onChange={(e) =>
                                        setData('mail_type', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    {MAIL_TYPES.map((type) => (
                                        <option
                                            key={type.value}
                                            value={type.value}
                                        >
                                            {type.label}
                                        </option>
                                    ))}
                                </select>
                                <InputError
                                    message={errors.mail_type}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="email" value="Send to *" />
                                <TextInput
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    className="mt-1 block w-full"
                                    placeholder="recipient@example.com"
                                    required
                                />
                                <InputError
                                    message={errors.email}
                                    className="mt-1"
                                />
                            </div>

                            <div className="flex justify-end">
                                <PrimaryButton
                                    type="submit"
                                    disabled={processing}
                                >
                                    {processing && (
                                        <LoadingSpinner
                                            size="sm"
                                            className="me-2 text-white"
                                        />
                                    )}
                                    Send Test Email
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
