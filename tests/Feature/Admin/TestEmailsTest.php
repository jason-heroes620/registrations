<?php

namespace Tests\Feature\Admin;

use App\Mail\NewRegistrationAdminMail;
use App\Mail\PaymentConfirmedMail;
use App\Mail\RegistrationReceivedMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TestEmailsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_test_email_page(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->get(route('admin.test-emails.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/TestEmails/Index'));
    }

    public function test_admin_can_send_each_test_email_type(): void
    {
        Mail::fake();
        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.test-emails.send'), [
                'mail_type' => 'new_registration',
                'email' => 'admin@bonbon.com.my',
            ])
            ->assertRedirect();

        $this->actingAs($admin)
            ->post(route('admin.test-emails.send'), [
                'mail_type' => 'registration_received',
                'email' => 'guest@example.com',
            ])
            ->assertRedirect();

        $this->actingAs($admin)
            ->post(route('admin.test-emails.send'), [
                'mail_type' => 'payment_confirmed',
                'email' => 'guest@example.com',
            ])
            ->assertRedirect();

        Mail::assertSent(NewRegistrationAdminMail::class, fn (NewRegistrationAdminMail $mail) => $mail->hasTo('admin@bonbon.com.my'));
        Mail::assertSent(RegistrationReceivedMail::class, fn (RegistrationReceivedMail $mail) => $mail->hasTo('guest@example.com'));
        Mail::assertSent(PaymentConfirmedMail::class, fn (PaymentConfirmedMail $mail) => $mail->hasTo('guest@example.com'));
    }

    public function test_test_email_requires_valid_input(): void
    {
        Mail::fake();
        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->from(route('admin.test-emails.index'))
            ->post(route('admin.test-emails.send'), [
                'mail_type' => 'unknown',
                'email' => 'not-an-email',
            ])
            ->assertSessionHasErrors(['mail_type', 'email']);

        Mail::assertNothingSent();
    }

    public function test_guest_cannot_access_test_email(): void
    {
        $this->get(route('admin.test-emails.index'))
            ->assertRedirect(route('login'));
    }
}
