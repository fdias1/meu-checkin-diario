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

// Validate username
function validateUsername(username) {
  if (!username || typeof username !== "string") {
    return { valid: false, error: "Username is required" };
  }

  const trimmed = username.trim();
  if (trimmed.length < 3 || trimmed.length > 30) {
    return { valid: false, error: "Username must be between 3 and 30 characters" };
  }

  // Only letters, numbers, hyphens, and underscores
  const usernameRegex = /^[a-zA-Z0-9_-]+$/;
  if (!usernameRegex.test(trimmed)) {
    return {
      valid: false,
      error: "Username can only contain letters, numbers, hyphens, and underscores",
    };
  }

  return { valid: true, username: trimmed };
}

// GET /api/checkins?username=xxx - Get all checkin dates for a username
export async function GET(request) {
  try {
    await ensureDatabaseInitialized();

    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    const validation = validateUsername(username);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const checkins = await getCheckins(validation.username);
    return NextResponse.json(checkins, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/checkins:", error);
    return NextResponse.json({ error: "Failed to fetch checkins" }, { status: 500 });
  }
}

// POST /api/checkins - Create a new checkin for today or a specific date
export async function POST(request) {
  try {
    await ensureDatabaseInitialized();

    const body = await request.json();
    const { username, date } = body;

    const validation = validateUsername(username);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Use provided date or default to today
    let checkinDate;
    if (date) {
      // Validate date format (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        return NextResponse.json({ error: "Invalid date format. Use YYYY-MM-DD" }, { status: 400 });
      }
      
      // Validate that the date is valid
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return NextResponse.json({ error: "Invalid date" }, { status: 400 });
      }
      
      checkinDate = date;
    } else {
      // Get today's date in YYYY-MM-DD format
      checkinDate = new Date().toISOString().split("T")[0];
    }

    // Check if checkin already exists for this date and username
    const exists = await checkinExists(checkinDate, validation.username);
    if (exists) {
      const dateLabel = checkinDate === new Date().toISOString().split("T")[0] 
        ? "today" 
        : `date ${checkinDate}`;
      return NextResponse.json({ error: `Check-in already registered for ${dateLabel}` }, { status: 400 });
    }

    const checkin = await createCheckin(checkinDate, validation.username);
    return NextResponse.json(checkin, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/checkins:", error);

    // Handle duplicate key error
    if (error.message && error.message.includes("already exists")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ error: "Failed to create checkin" }, { status: 500 });
  }
}
