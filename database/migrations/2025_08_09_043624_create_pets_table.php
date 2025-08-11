<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pets', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('species')->index();
            $table->string('breed')->nullable();
            $table->unsignedTinyInteger('age')->nullable();
            $table->enum('gender', ['male','female','unknown'])->default('unknown');
            $table->string('owner_name');
            $table->string('owner_contact')->nullable();
            $table->boolean('vaccinated')->default(false);
            $table->date('vaccination_date')->nullable();
            $table->text('notes')->nullable();
            $table->string('image')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pets');
    }
};
