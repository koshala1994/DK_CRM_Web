<?php

namespace App\Http\Controllers;

use App\Models\Location;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    private function rules(): array
    {
        return ['name' => 'required|string|max:100', 'address' => 'required|string|max:255'];
    }

    public function index()
    {
        return Location::orderBy('name')->get(['id', 'name', 'address']);
    }

    public function store(Request $request)
    {
        return Location::create($request->validate($this->rules()));
    }

    public function update(Request $request, Location $location)
    {
        $location->update($request->validate($this->rules()));
        return $location;
    }

    public function destroy(Location $location)
    {
        $location->delete();
        return response()->noContent();
    }
}