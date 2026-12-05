<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Messages libres de la page Contact : question, partenariat, candidature, presse.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 24)->unique();
            $table->string('objet', 20)->index();
            $table->string('nom', 120);
            $table->string('email', 190);
            $table->string('telephone', 24)->nullable();
            $table->text('message');
            $table->timestamp('accord_at')->comment('Accord donné pour être recontacté');
            $table->string('ip_empreinte', 64)->nullable()->comment('HMAC de l’adresse IP, pas l’adresse elle-même');
            $table->string('statut', 20)->default('nouveau')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
