import DangerButton from '@/Components/DangerButton';
import LoadingSpinner from '@/Components/LoadingSpinner';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';

interface ConfirmModalProps {
    show: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    processing?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

export default function ConfirmModal({
    show,
    title,
    message,
    confirmLabel = 'Delete',
    processing = false,
    onConfirm,
    onClose,
}: ConfirmModalProps) {
    return (
        <Modal show={show} maxWidth="md" onClose={onClose}>
            <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm text-gray-600">{message}</p>

                <div className="mt-6 flex justify-end gap-3">
                    <SecondaryButton onClick={onClose} disabled={processing}>
                        Cancel
                    </SecondaryButton>
                    <DangerButton onClick={onConfirm} disabled={processing}>
                        {processing && (
                            <LoadingSpinner
                                size="sm"
                                className="me-2 text-white"
                            />
                        )}
                        {confirmLabel}
                    </DangerButton>
                </div>
            </div>
        </Modal>
    );
}
