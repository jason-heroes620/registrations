<?php

namespace App\Http\Requests\Admin;

use App\Models\Pet;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) $this->input('name', '')),
            'is_active' => $this->has('is_active') ? $this->boolean('is_active') : true,
        ]);
    }

    public function rules(): array
    {
        /** @var Pet|null $pet */
        $pet = $this->route('pet');

        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('pets', 'name')->ignore($pet?->id),
            ],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
