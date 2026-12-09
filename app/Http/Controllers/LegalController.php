<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;

class LegalController extends Controller
{
    public function terms(Request $request)
    {
        return Inertia::render('Legal/Terms');
    }
    public function privacyPolicy(Request $request)
    {
        return Inertia::render('Legal/PrivacyPolicy');
    }
}
