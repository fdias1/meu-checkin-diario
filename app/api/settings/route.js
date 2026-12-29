import { NextResponse } from "next/server";
import {
  ensureDatabaseInitialized,
  getSettings,
  saveActivities,
  saveGoals,
} from "@/lib/db";
import {
  validateActivities,
  validateGoals,
  validateUsername,
} from "@/lib/validation";

// Evita que o build execute a rota (e acesse o banco) ao tentar pré-renderizá-la
export const dynamic = "force-dynamic";

const badRequest = (error) => NextResponse.json({ error }, { status: 400 });

// GET /api/settings?username=xxx - Get activities and goals for a username
export async function GET(request) {
  try {
    await ensureDatabaseInitialized();

    const { searchParams } = new URL(request.url);
    const user = validateUsername(searchParams.get("username"));
    if (!user.valid) return badRequest(user.error);

    return NextResponse.json(await getSettings(user.username));
  } catch (error) {
    console.error("Error in GET /api/settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// PUT /api/settings - Replace the activity list and/or the goals
export async function PUT(request) {
  try {
    await ensureDatabaseInitialized();

    const body = await request.json();
    const user = validateUsername(body.username);
    if (!user.valid) return badRequest(user.error);
    if (body.activities === undefined && body.goals === undefined) {
      return badRequest("Nothing to update");
    }

    const activities =
      body.activities !== undefined ? validateActivities(body.activities) : null;
    if (activities && !activities.valid) return badRequest(activities.error);

    const goals = body.goals !== undefined ? validateGoals(body.goals) : null;
    if (goals && !goals.valid) return badRequest(goals.error);

    if (activities) await saveActivities(user.username, activities.activities);
    if (goals) await saveGoals(user.username, goals.goals);

    return NextResponse.json(await getSettings(user.username));
  } catch (error) {
    console.error("Error in PUT /api/settings:", error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
