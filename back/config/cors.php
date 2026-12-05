<?php

/*
 * Le site public (Next.js) envoie ses formulaires depuis le navigateur : seule son adresse est
 * autorisée. En production, CORS_ALLOWED_ORIGINS liste les adresses du site, séparées par des
 * virgules (par exemple https://www.kaiadeveloppement.com,https://kaiadeveloppement.com).
 */

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['POST', 'OPTIONS'],

    'allowed_origins' => array_values(array_filter(array_map('trim', explode(',', (string) env('CORS_ALLOWED_ORIGINS', ''))))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['Accept', 'Content-Type'],

    'exposed_headers' => [],

    'max_age' => 86400,

    'supports_credentials' => false,

];
