<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pet extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'species',
        'breed',
        'age',
        'gender',
        'owner_name',
        'owner_contact',
        'vaccinated',
        'vaccination_date',
        'notes',
        'image',
    ];

    protected $casts = [
        'age' => 'integer',
        'vaccinated' => 'boolean',
        'vaccination_date' => 'date',
    ];
}
