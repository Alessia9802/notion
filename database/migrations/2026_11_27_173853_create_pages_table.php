<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('pages')->cascadeOnDelete();
            $table->string('title')->default('');
            $table->string('icon', 32)->nullable();
            $table->string('cover')->nullable();
            $table->json('content')->nullable();
            $table->boolean('is_favorite')->default(false);
            $table->unsignedInteger('position')->default(0);
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'parent_id', 'archived_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pages');
    }
};
