<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TestEmailRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'mail_type' => [
                'required',
                Rule::in(['new_registration', 'registration_received', 'payment_confirmed']),
            ],
            'email' => ['required', 'email'],
        ];
    }
}
