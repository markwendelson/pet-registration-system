<?php

namespace App\Http\Controllers;

use App\Models\Pet;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PageController extends Controller
{
    public function index()
    {
        $total_pets = Pet::count();
        $total_owners = Pet::distinct('owner_name')->count('owner_name');
        $vaccinated_count = Pet::where('vaccinated', 1)->count();
        $unvaccinated_count = Pet::where('vaccinated', 0)->count();

        $recent_registrations = Pet::latest() // order by created_at desc
            ->take(5) // last 5 entries
            ->get(['id', 'name', 'owner_name', 'created_at']);

        // Monthly registrations for the last 12 months
        $dbData = Pet::selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month, COUNT(*) as count')
                                ->whereYear('created_at', date('Y'))
                                ->groupBy('month')
                                ->orderBy('month', 'asc')
                                ->get();

        // Prepare fixed Jan–Dec array
        $barData = [];
        $months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

        foreach ($months as $i => $name) {
            $monthNumber = str_pad($i + 1, 2, '0', STR_PAD_LEFT);
            $ym = date('Y') . "-{$monthNumber}";
            $barData[] = [
                'name'  => $name,
                'pets'  => $dbData->get($ym, 0)
            ];
        }
        return Inertia::render('Dashboard', [
            'total_pets' => $total_pets,
            'total_owners' => $total_owners,
            'vaccinated_count' => $vaccinated_count,
            'unvaccinated_count' => $unvaccinated_count,
            'recent_registrations'=> $recent_registrations,
            'barData'=> $barData,
        ]);
    }
}
