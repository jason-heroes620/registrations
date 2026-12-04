<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PetRequest;
use App\Models\Pet;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PetSettingController extends Controller
{
    private const SORTABLE_COLUMNS = ['name', 'is_active', 'registrations_count', 'created_at'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $sort = in_array($request->input('sort'), self::SORTABLE_COLUMNS, true)
            ? (string) $request->input('sort')
            : 'name';
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';
        $perPage = min(max((int) $request->input('per_page', 10), 5), 50);

        $pets = Pet::query()
            ->withCount('registrations')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy($sort, $direction)
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Admin/Settings/Index', [
            'pets' => $pets,
            'filters' => [
                'search' => $search,
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function store(PetRequest $request): RedirectResponse
    {
        Pet::create($request->validated());

        return back()->with('success', 'Pet created successfully.');
    }

    public function update(PetRequest $request, Pet $pet): RedirectResponse
    {
        $pet->update($request->validated());

        return back()->with('success', 'Pet updated successfully.');
    }

    public function destroy(Pet $pet): RedirectResponse
    {
        $pet->delete();

        return back()->with('success', 'Pet deleted successfully.');
    }
}
