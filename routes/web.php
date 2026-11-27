<?php

use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [PageController::class, 'home'])->name('dashboard');

    Route::get('trash', [PageController::class, 'trash'])->name('trash');
    Route::get('pages/search', [PageController::class, 'search'])->name('pages.search');

    Route::post('pages', [PageController::class, 'store'])->name('pages.store');
    Route::get('pages/{page}', [PageController::class, 'show'])->name('pages.show');
    Route::patch('pages/{page}', [PageController::class, 'update'])->name('pages.update');
    Route::post('pages/{page}/cover', [PageController::class, 'uploadCover'])->name('pages.cover');
    Route::post('pages/{page}/archive', [PageController::class, 'archive'])->name('pages.archive');
    Route::post('pages/{page}/restore', [PageController::class, 'restore'])->name('pages.restore');
    Route::delete('pages/{page}', [PageController::class, 'destroy'])->name('pages.destroy');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
