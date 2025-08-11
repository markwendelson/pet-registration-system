<?php

use App\Http\Controllers\PageController;
use App\Http\Controllers\PetController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;



Route::middleware('auth')->group(function () {
    Route::get('/', [PageController::class, 'index'])->name('index');
    Route::get('/dashboard', [PageController::class, 'index'])->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::prefix('pets')->group(function () {
        Route::get('/', [PetController::class, 'index'])->name('pets.index');
        Route::post('/', [PetController::class, 'store'])->name('pets.store');
        Route::get('/list', [PetController::class, 'list'])->name('pets.list');
        Route::get('/{pet}', [PetController::class, 'show'])->name('pets.show');
        Route::put('/{pet}', [PetController::class, 'update'])->name('pets.update');
        Route::delete('/{pet}', [PetController::class, 'destroy'])->name('pets.destroy');
    });
});




require __DIR__.'/auth.php';
