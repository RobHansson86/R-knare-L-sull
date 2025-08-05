import { NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';

export async function GET(request) {
  try {
    // Construct the full path to the JSON file
    const jsonDirectory = path.join(process.cwd(), 'data');
    const fileContents = await fs.readFile(path.join(jsonDirectory, 'materials.json'), 'utf8');

    // Parse the JSON data and send it as a response
    const materials = JSON.parse(fileContents);

    return NextResponse.json(materials);
  } catch (error) {
    console.error(error);
    return new NextResponse(
      JSON.stringify({ message: "Error reading materials data." }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
