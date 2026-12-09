<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contenus', function (Blueprint $table) {
            $table->string('cle')->primary();
            $table->unsignedTinyInteger('nombre_images')->default(0);
            $table->unsignedInteger('version')->default(0);
            $table->json('brouillon')->nullable();
            $table->json('publication')->nullable();
        });

        $rubriques = [
            'aerogare-fada-ngourma' => 8, 'villas-contemporaines' => 3,
            'atrium-sous-verriere' => 1, 'terrasse-sous-pergola' => 1,
        ];
        foreach (['histoire' => 3, 'engagement' => 4] as $section => $nombre) {
            for ($i = 1; $i <= $nombre; $i++) {
                $rubriques[$section.'-'.$i] = 0;
            }
        }
        foreach ($rubriques as $cle => $nombre) {
            DB::table('contenus')->insert(['cle' => $cle, 'nombre_images' => $nombre]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('contenus');
    }
};
