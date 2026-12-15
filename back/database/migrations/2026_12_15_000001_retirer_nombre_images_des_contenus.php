<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Le nombre de vues de chaque projet n'est plus tenu en base : les rubriques viennent du registre (App\Contenus\Registre). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contenus', function (Blueprint $table) {
            $table->dropColumn('nombre_images');
        });
    }

    public function down(): void
    {
        Schema::table('contenus', function (Blueprint $table) {
            $table->unsignedTinyInteger('nombre_images')->default(0);
        });
    }
};
