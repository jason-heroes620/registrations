<?php

namespace App\Http\Requests\Guest;

use App\Models\EventRegistration;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEventRegistrationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $hasPet = $this->boolean('has_pet');

        $this->merge([
            'name' => trim((string) $this->input('name', '')),
            'email' => EventRegistration::normalizeEmail((string) $this->input('email', '')),
            'contact_no' => EventRegistration::normalizeContactNo((string) $this->input('contact_no', '')),
            'has_pet' => $hasPet,
            'pet_id' => $hasPet && filled($this->input('pet_id')) ? $this->input('pet_id') : null,
            'pet_name' => $hasPet && filled($this->input('pet_id'))
                ? trim((string) $this->input('pet_name', ''))
                : null,
        ]);
    }

    public function rules(): array
    {
        $hasPet = $this->boolean('has_pet');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email:rfc', 'max:255'],
            'contact_no' => ['required', 'string', 'min:6', 'max:30'],
            'has_pet' => ['required', 'boolean'],
            'pet_id' => [
                Rule::requiredIf($hasPet),
                'nullable',
                Rule::exists('pets', 'id')->where('is_active', true),
            ],
            'pet_name' => [
                Rule::requiredIf($hasPet),
                'nullable',
                'string',
                'max:255',
            ],
            'pet_age' => [
                'nullable',
                'string',
                'max:50',
            ],
            'payment_receipt' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'pet_id.required' => 'Please select a pet.',
            'pet_name.required' => 'Please enter your pet name.',
            'payment_receipt.required' => 'Please upload your payment receipt (image or PDF).',
            'payment_receipt.mimes' => 'Payment receipt must be a JPG, PNG, WEBP image or PDF file.',
            'payment_receipt.max' => 'Payment receipt must not exceed 5 MB.',
        ];
    }
}
