<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\EventUserController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\PaymentSimulatorController;
use App\Http\Controllers\Admin\PetSettingController;
use App\Http\Controllers\Admin\TestEmailController;
use App\Http\Controllers\Guest\EventRegistrationController;
use App\Http\Controllers\Guest\PaymentController as GuestPaymentController;
use App\Http\Controllers\Guest\PaymentReturnController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\LegalController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::get('/events/{event:slug}', [EventRegistrationController::class, 'show'])
    ->name('events.show');
Route::post('/events/{event:slug}/register', [EventRegistrationController::class, 'store'])
    ->name('events.register');
Route::get('/events/{event:slug}/thank-you', [EventRegistrationController::class, 'thankYou'])
    ->name('events.thank-you');

Route::get('/legal/terms', [LegalController::class, 'terms'])->name('legal.terms');
Route::get('/legal/privacy-policy', [LegalController::class, 'privacyPolicy'])->name('legal.privacy-policy');

Route::get('/storage-link', function () {
    Artisan::call('storage:link');
    return Artisan::output(); // This will echo "The [public/storage] directory has been linked."
});

Route::get('/payment/dummy', [GuestPaymentController::class, 'dummy'])->name('payments.dummy');
Route::get('/payment/{registration}/pay', [GuestPaymentController::class, 'pay'])->name('payments.pay');
Route::get('/payment-return/{refNo}', [PaymentReturnController::class, 'show'])->name('payments.return');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/events', [EventController::class, 'index'])->name('events.index');
        Route::post('/events', [EventController::class, 'store'])->name('events.store');
        Route::put('/events/{event}', [EventController::class, 'update'])->name('events.update');
        Route::delete('/events/{event}', [EventController::class, 'destroy'])->name('events.destroy');

        Route::get('/event-users', [EventUserController::class, 'index'])->name('event-users.index');
        Route::get('/event-users/export', [EventUserController::class, 'export'])->name('event-users.export');

        Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{order}', [OrderController::class, 'show'])->name('orders.show');

        Route::get('/payments', [PaymentController::class, 'index'])->name('payments.index');

        Route::get('/payment-simulator', [PaymentSimulatorController::class, 'index'])->name('payment-simulator.index');
        Route::post('/payment-simulator/run', [PaymentSimulatorController::class, 'run'])->name('payment-simulator.run');

        Route::get('/settings', [PetSettingController::class, 'index'])->name('settings.index');
        Route::post('/settings/pets', [PetSettingController::class, 'store'])->name('pets.store');
        Route::put('/settings/pets/{pet}', [PetSettingController::class, 'update'])->name('pets.update');
        Route::delete('/settings/pets/{pet}', [PetSettingController::class, 'destroy'])->name('pets.destroy');

        Route::get('/test-emails', [TestEmailController::class, 'index'])->name('test-emails.index');
        Route::post('/test-emails', [TestEmailController::class, 'send'])->name('test-emails.send');
    });
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
