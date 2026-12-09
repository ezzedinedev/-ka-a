<?php

/*
 * Le site public (Next.js) envoie ses formulaires depuis le navigateur : seule son adresse est
 * autorisée. En production, CORS_ALLOWED_ORIGINS liste les adresses du site, séparées par des
 * virgules (par exemple https://www.kaiadeveloppement.com,https://kaiadeveloppement.com).
 */

return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],

    'allowed_origins' => array_values(array_filter(array_map('trim', explode(',', (string) env('CORS_ALLOWED_ORIGINS', ''))))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['Accept', 'Content-Type', 'X-XSRF-TOKEN', 'X-Requested-With'],

    'exposed_headers' => [],

    'max_age' => 86400,

    'supports_credentials' => true,

];
