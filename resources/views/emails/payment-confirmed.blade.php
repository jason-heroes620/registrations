<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Registration confirmed</title>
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
                            <h1 style="margin:0 0 8px;font-size:20px;color:#111827;">Registration Confirmed</h1>
                            <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#374151;font-weight:600;">
                                Hi {{ $registration->name }}, 
                            </p>
                            <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#374151;">
                                Your payment has been verified and your
                                registration for <strong>{{ $event->name }}</strong> is confirmed.
                            </p>
                            <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#374151;">
                                This email serves as your confirmation letter. We look forward to seeing you there!
                            </p>
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
                                <tr>
                                    <td style="padding:6px 0;width:160px;color:#6b7280;">Event</td>
                                    <td style="padding:6px 0;color:#111827;font-weight:600;">{{ $event->name }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Date</td>
                                    <td style="padding:6px 0;color:#111827;">{{ $event->start_at?->format('d M Y, h:i A') ?? '—' }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Name</td>
                                    <td style="padding:6px 0;color:#111827;">{{ $registration->name }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Contact No.</td>
                                    <td style="padding:6px 0;color:#111827;">{{ $registration->contact_no }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:6px 0;color:#6b7280;">Payment Status</td>
                                    <td style="padding:6px 0;color:#047857;font-weight:600;">{{ ucfirst($registration->payment_status) }}</td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
                <p style="margin:16px 0 0;font-size:12px;color:#9ca3af;">&copy; {{ date('Y') }} BonBon</p>
            </td>
        </tr>
    </table>
</body>
</html>
