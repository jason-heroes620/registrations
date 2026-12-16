<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'ipay88' => [
        'host_url' => env('IPAY88_HOST_URL', env('APP_URL')),
        'merchant_code' => env('IPAY88_MERCHANT_CODE', env('MERCHANT_CODE')),
        'merchant_key' => env('IPAY88_MERCHANT_KEY', env('MERCHANT_KEY')),
        'endpoint' => env('IPAY88_ENDPOINT', 'https://sandbox.ipay88.co.id/ePayment/entry.asp'),
        'currency' => env('IPAY88_CURRENCY', 'MYR'),
    ],

    'meta_pixel' => [
        'id' => env('META_PIXEL_ID'),
    ],
];
