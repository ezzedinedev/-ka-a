<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Demandes de prestation envoyées par la page « Parlons de votre projet » (cahier des charges §5.3),
 * et les documents qui les accompagnent.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demandes', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 24)->unique();

            $table->string('profil', 20);
            $table->string('prestation', 40)->index();
            $table->string('type_projet', 20)->nullable();
            $table->string('pays', 10);
            $table->string('ville', 120)->nullable();
            $table->unsignedInteger('surface')->nullable()->comment('m²');
            $table->string('delai', 20)->nullable();
            $table->unsignedBigInteger('budget')->nullable()->comment('FCFA');
            $table->json('avancement')->nullable();
            $table->text('description');

            $table->string('nom', 120);
            $table->string('organisation', 160)->nullable();
            $table->string('telephone', 24);
            $table->string('email', 190);
            $table->string('contact_prefere', 20)->nullable();
            $table->string('creneau', 20)->nullable();

            $table->timestamp('accord_at')->comment('Accord donné pour être recontacté');
            $table->string('ip_empreinte', 64)->nullable()->comment('HMAC de l’adresse IP, pas l’adresse elle-même');
            $table->string('statut', 20)->default('nouveau')->index();
            $table->timestamps();
        });

        Schema::create('demande_pieces', function (Blueprint $table) {
            $table->id();
            $table->foreignId('demande_id')->constrained()->cascadeOnDelete();
            $table->string('nom_origine', 190);
            $table->string('chemin', 255);
            $table->string('mime', 100);
            $table->unsignedInteger('taille')->comment('octets');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demande_pieces');
        Schema::dropIfExists('demandes');
    }
};
