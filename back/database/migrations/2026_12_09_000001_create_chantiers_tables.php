<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('chantiers', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('description')->nullable();
            $table->json('publication')->nullable();
            $table->timestamps();
        });
        Schema::create('chantier_membres', function (Blueprint $table) {
            $table->foreignId('chantier_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('role', 20);
            $table->primary(['chantier_id', 'user_id']);
        });
        Schema::create('lots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chantier_id')->constrained()->cascadeOnDelete();
            $table->string('nom');
            $table->decimal('poids', 6, 3)->unsigned();
            $table->unsignedTinyInteger('avancement')->default(0);
            $table->timestamps();
        });
        Schema::create('visites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chantier_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->unsignedInteger('effectif')->default(0);
            $table->text('compte_rendu');
            $table->timestamps();
        });
        Schema::create('taches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chantier_id')->constrained()->cascadeOnDelete();
            $table->string('nom');
            $table->date('debut')->nullable();
            $table->date('fin')->nullable();
            $table->unsignedTinyInteger('avancement')->default(0);
            $table->timestamps();
        });
        Schema::create('observations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chantier_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained();
            $table->text('texte');
            $table->timestamps();
        });
        Schema::create('documents_chantier', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chantier_id')->constrained()->cascadeOnDelete();
            $table->string('nom');
            $table->string('chemin');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents_chantier');
        Schema::dropIfExists('observations');
        Schema::dropIfExists('taches');
        Schema::dropIfExists('visites');
        Schema::dropIfExists('lots');
        Schema::dropIfExists('chantier_membres');
        Schema::dropIfExists('chantiers');
    }
};
