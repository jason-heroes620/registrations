<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Services\Ipay88Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function __construct(private Ipay88Service $ipay88) {}

    /**
     * Build the signed iPay88 redirect for a registration's active order.
     */
    public function pay(EventRegistration $registration)
    {
        $registration->loadMissing(['event', 'latestOrder']);

        abort_unless($registration->event && $registration->event->status === Event::STATUS_ACTIVE, 404);

        $order = $registration->latestOrder;

        if (! $order || ! $order->is_active) {
            abort(404);
        }

        $thankYou = redirect()->route('events.thank-you', [
            'event' => $registration->event->slug,
            'registration' => $registration->id,
        ]);

        if ($order->is_paid) {
            return $thankYou;
        }

        if (! $this->ipay88->isConfigured()) {
            return $thankYou->with('error', 'Payment gateway is not configured. Please contact the organiser.');
        }

        return $this->ipay88->redirectResponse(
            amount: number_format((float) $order->total_price, 2, '.', ''),
            refNo: $order->order_no,
            prodDesc: 'BonBon Registration '.($registration->event->code ?: $registration->event->name),
            remark: $order->order_no,
            userName: $registration->name,
            userEmail: $registration->email,
            userContact: $registration->contact_no,
        );
    }

    /**
     * Sandbox connectivity test: sends a RM 1.00 dummy (TEST-) reference.
     */
    public function dummy(): RedirectResponse|\Illuminate\Http\Response
    {
        if (! $this->ipay88->isConfigured()) {
            return redirect('/')->with('error', 'Payment gateway is not configured.');
        }

        return $this->ipay88->redirectResponse(
            amount: '1.00',
            refNo: 'TEST-'.Str::upper(Str::random(10)),
            prodDesc: 'BonBon Event Payment Dummy Test',
            remark: 'DUMMY_TEST',
            userName: 'Dummy Tester',
            userEmail: 'dummy@example.com',
            userContact: '0000000000',
        );
    }
}
