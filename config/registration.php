<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Registration Notification Recipients
    |--------------------------------------------------------------------------
    |
    | These addresses receive an email whenever a new event registration is
    | submitted. Override with a comma-separated REGISTRATION_ADMIN_RECIPIENTS
    | environment variable when needed.
    |
    */

    'admin_recipients' => env('REGISTRATION_ADMIN_RECIPIENTS')
        ? array_map('trim', explode(',', (string) env('REGISTRATION_ADMIN_RECIPIENTS')))
        : ['admin@bonbon.com.my', 'felicia.n@bonbon.com.my'],

];
