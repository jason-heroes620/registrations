<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New Event Registration</title>
</head>
<body style="margin:0;padding:24px 0;background-color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;border-collapse:collapse;">
                    <tr>
                        <td style="padding:24px;text-align:center;border-bottom:1px solid #e5e7eb;">
                            <img src="{{ $message->embed(public_path('images/BonBon-Logo.png')) }}" alt="BonBon" style="height:56px;width:auto;">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px;">
                            <h1 style="margin:0 0 8px;font-size:20px;color:#111827;">New Event Registration</h1>
                            <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#374151;">
                                A new registration has been submitted for <strong>{{ $event->name }}</strong>.
                            </p>
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
                                <tr>
                                    <td style="padding:6px 0;width:160px;color:#6b7280;">Name</td>
                                    <td style="padding:6px 0;color:#111827;font-weight:600;">{{ $registration->name }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Email</td>
                                    <td style="padding:6px 0;color:#111827;">{{ $registration->email }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Contact No.</td>
                                    <td style="padding:6px 0;color:#111827;">{{ $registration->contact_no }}</td>
                                </tr>
                                @if ($registration->has_pet)
                                    <tr>
                                        <td style="padding:6px 0;color:#6b7280;">Pet</td>
                                        <td style="padding:6px 0;color:#111827;">
                                            {{ $registration->pet?->name ?? 'Pet' }}@if ($registration->pet_name) ({{ $registration->pet_name }} @if ($registration->pet_age) - {{ $registration->pet_age }}@endif)@endif
                                        </td>
                                    </tr>
                                @endif
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Event Date</td>
                                    <td style="padding:6px 0;color:#111827;">{{ $event->start_at?->format('d M Y, h:i A') ?? '—' }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Fee</td>
                                    <td style="padding:6px 0;color:#111827;">RM {{ number_format((float) $event->price, 2) }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Payment Status</td>
                                    <td style="padding:6px 0;color:#111827;font-weight:600;">{{ ucfirst($registration->payment_status) }} Confirmation</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Received At</td>
                                    <td style="padding:6px 0;color:#111827;">{{ $registration->created_at?->format('d M Y, h:i A') ?? '—' }}</td>
                                </tr>
                            </table>
                            <p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#6b7280;">
                                Review the uploaded payment receipt in the admin panel to verify the payment.
                            </p>
                        </td>
                    </tr>
                </table>
                <p style="margin:16px 0 0;font-size:12px;color:#9ca3af;">&copy; {{ date('Y') }} BonBon</p>
            </td>
        </tr>
    </table>
</body>
</html>
