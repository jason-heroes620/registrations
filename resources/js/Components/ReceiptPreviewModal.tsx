import LoadingSpinner from '@/Components/LoadingSpinner';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { EventRegistrationItem } from '@/types/events';
import { useEffect, useState } from 'react';

interface ReceiptPreviewModalProps {
    registration: EventRegistrationItem | null;
    onClose: () => void;
}

export default function ReceiptPreviewModal({
    registration,
    onClose,
}: ReceiptPreviewModalProps) {
    const [mediaLoading, setMediaLoading] = useState(true);

    useEffect(() => {
        if (registration) {
            setMediaLoading(true);
        }
    }, [registration?.id]);

    const isPdf =
        registration?.payment_receipt_mime === 'application/pdf' ||
        registration?.payment_receipt_original_name
            ?.toLowerCase()
            .endsWith('.pdf');

    return (
        <Modal show={Boolean(registration)} maxWidth="2xl" onClose={onClose}>
            {registration && (
                <div className="p-6">
                    <div className="flex items-start justify-between gap-4 border-b border-gray-200 pb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Payment Receipt
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                {registration.name} &middot;{' '}
                                {registration.payment_receipt_original_name ??
                                    'Uploaded file'}
                            </p>
                        </div>
                        <a
                            href={registration.receipt_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                        >
                            Open in New Tab
                        </a>
                    </div>

                    <div className="relative mt-4 flex min-h-[320px] items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-2">
                        {mediaLoading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                                <LoadingSpinner size="lg" />
                            </div>
                        )}

                        {isPdf ? (
                            <iframe
                                src={registration.receipt_url}
                                title="Payment Receipt PDF"
                                className="h-[480px] w-full rounded bg-white"
                                onLoad={() => setMediaLoading(false)}
                            />
                        ) : (
                            <img
                                src={registration.receipt_url}
                                alt={`Receipt for ${registration.name}`}
                                className="max-h-[480px] w-auto rounded object-contain"
                                onLoad={() => setMediaLoading(false)}
                                onError={() => setMediaLoading(false)}
                            />
                        )}
                    </div>

                    <div className="mt-5 flex justify-end">
                        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
                    </div>
                </div>
            )}
        </Modal>
    );
}
