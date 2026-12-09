<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $status = in_array($request->input('status'), ['paid', 'unpaid'], true)
            ? (string) $request->input('status')
            : 'all';

        $orders = Order::query()
            ->with(['registration:id,name,email,contact_no', 'event:id,name'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('order_no', 'like', "%{$search}%")
                        ->orWhereHas('registration', function ($registration) use ($search) {
                            $registration->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                        });
                });
            })
            ->when($status === 'paid', fn ($query) => $query->where('is_paid', true))
            ->when($status === 'unpaid', fn ($query) => $query->where('is_paid', false))
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Order $order) => [
                'id' => $order->id,
                'order_no' => $order->order_no,
                'customer_name' => $order->registration?->name,
                'customer_email' => $order->registration?->email,
                'event_name' => $order->event?->name,
                'total_price' => $order->total_price,
                'is_paid' => $order->is_paid,
                'is_active' => $order->is_active,
                'created_at' => $order->created_at?->toISOString(),
            ]);

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load(['registration.pet:id,name', 'event:id,name,slug']);

        $payments = Payment::query()
            ->where('order_id', $order->id)
            ->orderByDesc('created_at')
            ->get([
                'id',
                'transaction_id',
                'payment_amount',
                'payment_date',
                'payment_method',
                'issuing_bank',
                'payment_status',
                'created_at',
            ]);

        return Inertia::render('Admin/Orders/Show', [
            'order' => [
                'id' => $order->id,
                'order_no' => $order->order_no,
                'description' => $order->description,
                'sub_total' => $order->sub_total,
                'discount_price' => $order->discount_price,
                'charges_total' => $order->charges_total,
                'total_price' => $order->total_price,
                'is_paid' => $order->is_paid,
                'is_active' => $order->is_active,
                'created_at' => $order->created_at?->toISOString(),
            ],
            'registration' => $order->registration ? [
                'id' => $order->registration->id,
                'name' => $order->registration->name,
                'email' => $order->registration->email,
                'contact_no' => $order->registration->contact_no,
                'has_pet' => $order->registration->has_pet,
                'pet_name' => $order->registration->pet_name,
                'pet_type' => $order->registration->pet?->name,
                'payment_status' => $order->registration->payment_status,
            ] : null,
            'event' => $order->event ? [
                'id' => $order->event->id,
                'name' => $order->event->name,
                'slug' => $order->event->slug,
            ] : null,
            'payments' => $payments,
        ]);
    }
}
