import { NextResponse } from "next/server";
import {
  createCheckin,
  ensureDatabaseInitialized,
  getCheckins,
  getSettings,
} from "@/lib/db";
import { validateUsername } from "@/lib/validation";

// Evita que o build execute a rota (e acesse o banco) ao tentar pré-renderizá-la
export const dynamic = "force-dynamic";

// GET /api/checkins?username=xxx - Get all checkins for a username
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

// POST /api/checkins - Create a checkin for today or a specific date,
// optionally linked to one of the user's activities
export async function POST(request) {
  try {
    await ensureDatabaseInitialized();

    const body = await request.json();
    const { username, date, activityId = null } = body;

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

    if (activityId !== null) {
      const { activities } = await getSettings(validation.username);
      if (!activities.some((activity) => activity.id === activityId)) {
        return NextResponse.json({ error: "Unknown activity" }, { status: 400 });
      }
    }

    const checkin = await createCheckin(checkinDate, validation.username, activityId);
    if (!checkin) {
      return NextResponse.json(
        { error: "Check-in already registered for this date and activity" },
        { status: 409 }
      );
    }
    return NextResponse.json(checkin, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/checkins:", error);

    return NextResponse.json({ error: "Failed to create checkin" }, { status: 500 });
  }
}
