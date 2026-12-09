<?php

/*
 * Réglages propres à KAÏA.
 */

return [

    'url_front' => env('KAIA_FRONT_URL', env('APP_ENV') === 'local' ? 'http://localhost:3100' : env('APP_URL')),

    /* Adresse qui reçoit les demandes et les messages du site. Sans elle, rien n'est envoyé (tout reste enregistré). */
    'notification' => env('KAIA_NOTIFICATION_EMAIL'),

    /* Envois acceptés par adresse IP et par formulaire, avant de répondre 429. */
    'limites' => [
        'par_minute' => (int) env('KAIA_ENVOIS_PAR_MINUTE', 3),
        'par_heure' => (int) env('KAIA_ENVOIS_PAR_HEURE', 30),
    ],

    /* Durée de validité des liens vers les pièces jointes dans le courriel de notification. */
    'liens_pieces_jours' => (int) env('KAIA_LIENS_PIECES_JOURS', 7),

];
