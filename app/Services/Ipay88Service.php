<?php

namespace App\Services;

use Illuminate\Http\Response;

/**
 * Thin wrapper around the iPay88 payment gateway (request signature and
 * browser redirect). Mirrors the BonBonEvents integration so both apps share
 * the same signature algorithm and callback contract.
 */
class Ipay88Service
{
    public function merchantCode(): string
    {
        return (string) config('services.ipay88.merchant_code', '');
    }

    public function merchantKey(): string
    {
        return (string) config('services.ipay88.merchant_key', '');
    }

    public function currency(): string
    {
        return (string) (config('services.ipay88.currency') ?: 'MYR');
    }

    public function endpoint(): string
    {
        return (string) (config('services.ipay88.endpoint') ?: 'https://sandbox.ipay88.co.id/ePayment/entry.asp');
    }

    public function isConfigured(): bool
    {
        return $this->merchantCode() !== '' && $this->merchantKey() !== '';
    }

    /**
     * iPay88 SHA512 signature: key + code + refNo + amount(digits only) + currency + 'Events'.
     */
    public function signature(string $refNo, string $amount, ?string $currency = null): string
    {
        if (! $this->isConfigured()) {
            return '';
        }

        $raw = $this->merchantKey()
            .$this->merchantCode()
            .$refNo
            .str_replace(['.', ','], '', $amount)
            .($currency ?? $this->currency())
            .'Registrations';

        return hash_hmac('sha512', $raw, $this->merchantKey());
    }

    public function verifySignature(string $refNo, string $amount, string $currency, string $signature): bool
    {
        $expected = $this->signature($refNo, $amount, $currency);

        return $expected !== '' && hash_equals($expected, $signature);
    }

    public function responseUrl(): string
    {
        return $this->hostUrl().'/api/payments/frontend-callback';
    }

    public function backendUrl(): string
    {
        return $this->hostUrl().'/api/payments/backend-callback';
    }

    /**
     * Build an auto-submitting HTML form that redirects the browser to iPay88.
     */
    public function redirectResponse(
        string $amount,
        string $refNo,
        string $prodDesc,
        string $remark,
        string $userName,
        string $userEmail,
        string $userContact,
    ): Response {
        $fields = [
            'MerchantCode' => $this->merchantCode(),
            'RefNo' => $refNo,
            'Amount' => $amount,
            'Currency' => $this->currency(),
            'ProdDesc' => $prodDesc,
            'UserName' => $userName,
            'UserEmail' => $userEmail,
            'UserContact' => $userContact,
            'Remark' => $remark,
            'Signature' => $this->signature($refNo, $amount, $this->currency()),
            'Xfield1' => 'Registrations',
            'ResponseURL' => $this->responseUrl(),
            'BackendURL' => $this->backendUrl(),
        ];

        $inputs = '';
        foreach ($fields as $key => $value) {
            $inputs .= '<input type="hidden" name="'.e((string) $key).'" value="'.e((string) $value).'">';
        }

        $html = '<!doctype html><html><head><meta charset="utf-8">'
            .'<meta name="viewport" content="width=device-width, initial-scale=1">'
            .'<title>Redirecting to payment...</title></head><body>'
            .'<form id="ipay88" method="POST" action="'.e($this->endpoint()).'">'.$inputs.'</form>'
            .'<script>document.getElementById("ipay88").submit();</script>'
            .'</body></html>';

        return response($html);
    }

    private function hostUrl(): string
    {
        return rtrim((string) config('services.ipay88.host_url', ''), '/');
    }
}
