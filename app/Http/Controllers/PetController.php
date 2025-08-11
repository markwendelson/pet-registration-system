<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Pet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PetController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('Pets');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        Log::info($request->all());
        
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'species' => 'required|string|max:255',
            'breed' => 'nullable|string|max:255',
            'age' => 'nullable|integer',
            'gender' => 'nullable|string',
            'owner_name' => 'nullable|string|max:255',
            'owner_contact' => 'nullable|string|max:255',
            'vaccinated' => 'boolean',
            'vaccination_date' => 'nullable|date',
            'notes' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

         // If image is uploaded
        if ($request->hasFile('image')) {

             if (!Storage::disk('public')->exists('pets')) {
                Storage::disk('public')->makeDirectory('pets');
            }

            // Store new image
            $path = $request->file('image')->store('pets', 'public');
            $validated['image'] = $path;
        }

        $pet = Pet::create($validated);

        return response()->json([
            'message' => 'Pet saved successfully!',
            'data' => $pet
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Pet $pet)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Pet $pet)
    {
        Log::info($request->all());

        // ✅ Validate input
        $validated = $request->validate([
            'name'              => 'required|string|max:255',
            'species'           => 'required|string|max:255',
            'breed'             => 'nullable|string|max:255',
            'age'               => 'nullable|integer|min:0',
            'gender'            => 'nullable|string|in:Male,Female',
            'owner_name'        => 'required|string|max:255',
            'owner_contact'     => 'nullable|string|max:255',
            'vaccinated'        => 'boolean',
            'vaccination_date'  => 'nullable|date',
            'notes'             => 'nullable|string',
            'image'             => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        // ✅ If there's a new image
        if ($request->hasFile('image')) {
            // Create folder if not exists
            if (!Storage::disk('public')->exists('pets')) {
                Storage::disk('public')->makeDirectory('pets');
            }

            // Delete old image if exists
            if ($pet->image && Storage::disk('public')->exists($pet->image)) {
                Storage::disk('public')->delete($pet->image);
            }

            // Store new image
            $validated['image'] = $request->file('image')->store('pets', 'public');
        }

        // ✅ Update all fields
        $pet->update($validated);

        return response()->json([
            'message' => 'Pet updated successfully.',
            'pet' => $pet
        ]);
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Pet $pet)
    {
        Log::info('deleting pet..');
        $pet->delete();
    }

    public function list(Request $request)
    {
        $perPage = $request->query('per_page', 10); // default to 10 if not provided

        $pets = Pet::orderBy('created_at', 'desc')->paginate($perPage);

        return response()->json($pets);
    }
}
