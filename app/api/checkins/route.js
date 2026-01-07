import { NextResponse } from "next/server";
import { getCheckins, createCheckin, initDatabase, checkinExists } from "@/lib/db";

// Initialize database on first request
let dbInitialized = false;

async function ensureDatabaseInitialized() {
  if (!dbInitialized) {
    try {
      await initDatabase();
      dbInitialized = true;
    } catch (error) {
      console.error("Database initialization error:", error);
    }
  }
}

// GET /api/checkins - Get all checkin dates
export async function GET() {
  try {
    await ensureDatabaseInitialized();
    const checkins = await getCheckins();
    return NextResponse.json(checkins, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/checkins:", error);
    return NextResponse.json(
      { error: "Failed to fetch checkins" },
      { status: 500 }
    );
  }
}

// POST /api/checkins - Create a new checkin for today
export async function POST() {
  try {
    await ensureDatabaseInitialized();
    
    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split("T")[0];

    // Check if checkin already exists for today
    const exists = await checkinExists(today);
    if (exists) {
      return NextResponse.json(
        { error: "Check-in already registered for today" },
        { status: 400 }
      );
    }

    const checkin = await createCheckin(today);
    return NextResponse.json(checkin, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/checkins:", error);
    
    // Handle duplicate key error
    if (error.message && error.message.includes("already exists")) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Failed to create checkin" },
      { status: 500 }
    );
  }
}
