import { NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';

// Helper function to calculate distance cost
const calculateDistanceCost = (distanceKm) => {
  const baseCost = 800; // Base fee
  const perKmCost = 40; // Cost per km
  const total = baseCost + distanceKm * perKmCost;
  return total < 800 ? 800 : total; // Ensure minimum cost is the base cost
};

// Function to fetch distance from Google Maps API
async function fetchDistance(destination) {
  const origin = "Karlsviksvägen 79, Luleå";
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    throw new Error("Google Maps API key is not configured.");
  }

  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(
    origin
  )}&destinations=${encodeURIComponent(destination)}&key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'OK' || !data.rows?.[0]?.elements?.[0]?.distance) {
      console.error("Google Maps API Error:", data.error_message || data.status);
      // Return 0 distance on API error to allow calculation to proceed without travel cost
      return 0;
    }

    const meters = data.rows[0].elements[0].distance.value || 0;
    return meters / 1000; // Convert to kilometers
  } catch (error) {
    console.error("Error fetching distance:", error);
    return 0; // Return 0 on network or other fetch errors
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { type, thickness, area, address } = body;

    // --- 1. Find Material Price ---
    const jsonDirectory = path.join(process.cwd(), 'data');
    const fileContents = await fs.readFile(path.join(jsonDirectory, 'materials.json'), 'utf8');
    const materials = JSON.parse(fileContents);

    const selectedMaterial = materials.find(
      (m) => m.type === type && m.thickness === thickness
    );

    if (!selectedMaterial) {
      return new NextResponse(JSON.stringify({ message: "Material not found." }), { status: 400 });
    }

    const materialCost = selectedMaterial.pricePerSqm * area;

    // --- 2. Calculate Travel Cost ---
    let travelCost = 0;
    let distanceKm = 0;
    if (address) {
      distanceKm = await fetchDistance(address);
      travelCost = calculateDistanceCost(distanceKm);
    }

    // --- 3. Calculate Total Price ---
    const totalPrice = materialCost + travelCost;

    // --- 4. Return Response ---
    return NextResponse.json({
      materialCost: materialCost,
      travelCost: travelCost,
      totalPrice: totalPrice,
      distance: distanceKm,
    });

  } catch (error) {
    console.error("Calculation Error:", error);
    return new NextResponse(
      JSON.stringify({ message: "An internal error occurred." }),
      { status: 500 }
    );
  }
}
