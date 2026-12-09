<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Api\PaymentController as ApiPaymentController;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\Ipay88Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PaymentSimulatorController extends Controller
{
    public function __construct(private Ipay88Service $ipay88) {}

    public function index(): Response
    {
        $orders = Order::query()
            ->with(['registration:id,name,email', 'event:id,name'])
            ->where('is_active', true)
            ->orderByDesc('created_at')
            ->limit(25)
            ->get()
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'order_no' => $order->order_no,
                'customer_name' => $order->registration?->name,
                'customer_email' => $order->registration?->email,
                'event_name' => $order->event?->name,
                'total_price' => $order->total_price,
                'is_paid' => $order->is_paid,
            ]);

        return Inertia::render('Admin/PaymentSimulator/Index', [
            'orders' => $orders,
            'configured' => $this->ipay88->isConfigured(),
        ]);
    }

    /**
     * Simulate an iPay88 server-to-server callback by replaying a correctly
     * signed payload through the real webhook handler.
     */
    public function run(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'order_no' => ['required', 'string', 'exists:orders,order_no'],
            'outcome' => ['required', 'in:success,failure'],
        ]);

        $order = Order::query()->where('order_no', $validated['order_no'])->firstOrFail();

        if ($order->is_paid) {
            return back()->with('error', 'Order '.$order->order_no.' is already paid.');
        }

        if (! $this->ipay88->isConfigured()) {
            return back()->with('error', 'iPay88 is not configured. Set the merchant code and key first.');
        }

        $amount = number_format((float) $order->total_price, 2, '.', '');
        $currency = $this->ipay88->currency();

        $payload = [
            'MerchantCode' => $this->ipay88->merchantCode(),
            'RefNo' => $order->order_no,
            'Amount' => $amount,
            'Currency' => $currency,
            'Status' => $validated['outcome'] === 'success' ? '1' : '0',
            'Signature' => $this->ipay88->signature($order->order_no, $amount, $currency),
            'TranDate' => now()->format('Ymd His'),
            'TransId' => 'SIM'.Str::upper(Str::random(8)),
            'S_bankname' => 'TEST BANK',
        ];

        $webhookRequest = Request::create('/api/payments/backend', 'POST', $payload);
        $response = app(ApiPaymentController::class)->backend($webhookRequest);

        if ($response->getStatusCode() !== 200 || trim((string) $response->getContent()) !== 'RECEIVEOK') {
            return back()->with(
                'error',
                'Simulation rejected ('.$response->getStatusCode().' '.trim((string) $response->getContent()).').'
            );
        }

        return back()->with('success', 'Simulated '.$validated['outcome'].' payment for order '.$order->order_no.'.');
    }
}
