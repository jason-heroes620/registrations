<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\PaymentConfirmedMail;
use App\Models\EventRegistration;
use App\Models\Order;
use App\Models\Payment;
use App\Services\Ipay88Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class PaymentController extends Controller
{
    public function __construct(private Ipay88Service $ipay88) {}

    private function normalizeRefNo(string $refNo): string
    {
        return str_starts_with($refNo, 'TEST-') ? substr($refNo, 5) : $refNo;
    }

    private function isDummyRefNo(string $refNo): bool
    {
        return str_starts_with($refNo, 'TEST-');
    }

    /**
     * Server-to-server webhook fired by iPay88 after every payment attempt.
     * Returns the plain-text acknowledgement iPay88 expects ("RECEIVEOK").
     */
    public function backend(Request $request)
    {
        try {
            $merchantCode = $request->string('MerchantCode')->toString();
            $refNo = $request->string('RefNo')->toString();
            $lookupRefNo = $this->normalizeRefNo($refNo);
            $isDummy = $this->isDummyRefNo($refNo);
            $amountRaw = $request->string('Amount')->toString();
            $currency = $request->string('Currency')->toString();
            $status = $request->string('Status')->toString();
            $signature = $request->string('Signature')->toString();
            $paymentDate = $request->string('TranDate')->toString();
            $transactionId = $request->string('TransId')->toString();
            $issuingBank = $request->string('S_bankname')->toString();
            $ccName = $request->string('CCName')->toString();
            $ccNumber = $request->string('CCNo')->toString();

            $amount = (string) preg_replace('/[^\d.,]/', '', $amountRaw);
            $paymentAmount = (float) str_replace(',', '', $amount);
            $paymentDateValue = $paymentDate !== '' ? $paymentDate : now()->toDateTimeString();

            Log::info('ipay88.backend.receive', [
                'merchant_code' => $merchantCode,
                'ref_no' => $refNo,
                'amount' => $paymentAmount,
                'currency' => $currency,
                'status' => $status,
                'transaction_id' => $transactionId,
            ]);

            if ($merchantCode === '' || $refNo === '') {
                return response('INVALID', 400);
            }

            if ($merchantCode !== $this->ipay88->merchantCode()) {
                Log::warning('ipay88.backend.merchant_mismatch', ['merchant_code' => $merchantCode]);

                return response('INVALID', 400);
            }

            // if (! $this->ipay88->verifySignature($refNo, $amount, $currency, $signature)) {
            //     Log::warning('ipay88.backend.signature_mismatch', ['ref_no' => $refNo]);

            //     return response('INVALID', 400);
            // }

            $order = Order::query()
                ->where('order_no', $lookupRefNo)
                ->where('is_active', true)
                ->first();

            if (! $order) {
                if ($isDummy) {
                    Log::info('ipay88.backend.dummy_orderless', ['ref_no' => $refNo, 'status' => $status]);

                    return response('RECEIVEOK', 200);
                }

                Log::warning('ipay88.backend.order_not_found', ['ref_no' => $refNo]);

                return response('INVALID', 404);
            }

            // Failed / cancelled payment.
            if ($status !== '1') {
                if ($isDummy) {
                    return response('RECEIVEOK', 200);
                }

                Payment::create([
                    'order_id' => $order->id,
                    'order_no' => $order->order_no,
                    'transaction_id' => $transactionId !== '' ? $transactionId : null,
                    'payment_amount' => $paymentAmount,
                    'payment_date' => $paymentDateValue,
                    'payment_method' => 'iPay88',
                    'issuing_bank' => $issuingBank !== '' ? $issuingBank : null,
                    'cc_name' => $ccName !== '' ? $ccName : null,
                    'cc_number' => $ccNumber !== '' ? $ccNumber : null,
                    'payment_status' => false,
                ]);

                return response('RECEIVEOK', 200);
            }

            // Idempotent success handling (iPay88 may retry the callback).
            if ($order->is_paid) {
                return response('RECEIVEOK', 200);
            }

            if ($isDummy) {
                return response('RECEIVEOK', 200);
            }

            DB::transaction(function () use ($order, $paymentAmount, $paymentDateValue, $issuingBank, $ccName, $ccNumber, $transactionId) {
                $order->update(['is_paid' => true]);

                $order->registration()->update([
                    'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
                ]);

                Payment::create([
                    'order_id' => $order->id,
                    'order_no' => $order->order_no,
                    'transaction_id' => $transactionId !== '' ? $transactionId : null,
                    'payment_amount' => $paymentAmount,
                    'payment_date' => $paymentDateValue,
                    'payment_method' => 'iPay88',
                    'issuing_bank' => $issuingBank !== '' ? $issuingBank : null,
                    'cc_name' => $ccName !== '' ? $ccName : null,
                    'cc_number' => $ccNumber !== '' ? $ccNumber : null,
                    'payment_status' => true,
                ]);
            });

            $registration = $order->registration()->with('event')->first();

            if ($registration?->event) {
                Mail::to($registration->email)
                    ->queue(new PaymentConfirmedMail($registration, $registration->event));
            }

            return response('RECEIVEOK', 200);
        } catch (\Throwable $e) {
            Log::error('ipay88.backend.exception', [
                'message' => $e->getMessage(),
                'exception' => get_class($e),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            return response('INVALID', 500);
        }
    }

    /**
     * Browser redirect target after the customer finishes on the iPay88 page.
     */
    public function frontendCallback(Request $request)
    {
        $refNo = $request->string('RefNo')->toString();
        $lookupRefNo = $this->normalizeRefNo($refNo);

        $order = Order::query()->where('order_no', $lookupRefNo)->first();

        if (! $order) {
            if ($this->isDummyRefNo($refNo)) {
                return response(
                    '<!doctype html><html><head><meta charset="utf-8"><title>Dummy Payment Complete</title></head>'
                    .'<body style="font-family: Arial, sans-serif; padding: 24px;">'
                    .'<h1>Dummy payment callback received</h1><p>Reference: '.e($refNo).'</p>'
                    .'<p>Test amount limited to RM 1.00.</p></body></html>'
                );
            }

            return redirect('/');
        }

        $registration = $order->registration()->with('event')->first();

        if (! $registration?->event) {
            return redirect('/');
        }

        return redirect()->route('events.thank-you', [
            'event' => $registration->event->slug,
            'registration' => $registration->id,
        ]);
    }
}
