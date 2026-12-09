<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $status = in_array($request->input('status'), ['success', 'failed'], true)
            ? (string) $request->input('status')
            : 'all';

        $payments = Payment::query()
            ->with(['order:id,order_no,event_id,event_registration_id', 'order.registration:id,name,email', 'order.event:id,name'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('order_no', 'like', "%{$search}%")
                        ->orWhere('transaction_id', 'like', "%{$search}%");
                });
            })
            ->when($status === 'success', fn ($query) => $query->where('payment_status', true))
            ->when($status === 'failed', fn ($query) => $query->where('payment_status', false))
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Payment $payment) => [
                'id' => $payment->id,
                'order_id' => $payment->order_id,
                'order_no' => $payment->order_no,
                'customer_name' => $payment->order?->registration?->name,
                'event_name' => $payment->order?->event?->name,
                'transaction_id' => $payment->transaction_id,
                'payment_amount' => $payment->payment_amount,
                'payment_date' => $payment->payment_date?->toISOString(),
                'payment_method' => $payment->payment_method,
                'issuing_bank' => $payment->issuing_bank,
                'payment_status' => $payment->payment_status,
                'created_at' => $payment->created_at?->toISOString(),
            ]);

        return Inertia::render('Admin/Payments/Index', [
            'payments' => $payments,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }
}
