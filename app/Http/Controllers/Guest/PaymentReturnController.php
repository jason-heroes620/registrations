<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Event;

class PaymentReturnController extends Controller
{
    /**
     * Standalone page the gateway (or an operator) can return the customer to.
     * Success is driven purely by the status query string; order details are
     * added as optional enrichment when the reference matches a known order.
     */
    public function show(Request $request, string $refNo): Response
    {
        $status = (string) $request->query('status', '');
        $order = Order::query()
            ->with('event:id,name')
            ->where('order_no', $refNo)
            ->first();
        $event = Event::query()->where('id', $order->event_id)->first();

        $success = $order->is_paid;

        return Inertia::render('Guest/Payments/Return', [
            'refNo' => $refNo,
            'event' => $event,
            'status' => $status,
            'success' => $success,
            'order' => $order ? [
                'order_no' => $order->order_no,
                'event_name' => $order->event?->name,
                'total_price' => $order->total_price,
                'is_paid' => $order->is_paid,
            ] : null,
        ]);
    }
}
