import { randomUUID } from "crypto";
import clientPromise from "./mongodb";
import { DEFAULT_GOALS } from "./activities";

const DB_NAME = "meu-checkin-diario";
const DUPLICATE_KEY = 11000;

async function getDb() {
  const client = await clientPromise;
  return client.db(DB_NAME);
}

const getCheckinsCollection = async () => (await getDb()).collection("checkins");
const getSettingsCollection = async () => (await getDb()).collection("settings");

async function createIndexes() {
  const checkins = await getCheckinsCollection();
  // One check-in per day for each activity. Documents without activity_id
  // (created before activities existed) are indexed as null.
  await checkins.createIndex(
    { username: 1, date: 1, activity_id: 1 },
    { unique: true }
  );
  await checkins.createIndex({ created_at: -1 });

  // Older versions allowed a single check-in per day
  for (const name of ["date_1", "date_1_username_1"]) {
    try {
      await checkins.dropIndex(name);
    } catch (e) {
      // Index doesn't exist, that's fine
    }
  }

  const settings = await getSettingsCollection();
  await settings.createIndex({ username: 1 }, { unique: true });
}

let initPromise = null;

// Runs once per server instance; a failure is logged and retried on the next request
export async function ensureDatabaseInitialized() {
  initPromise ??= createIndexes();
  try {
    await initPromise;
  } catch (error) {
    initPromise = null;
    console.error("Database initialization error:", error);
  }
}

// Get all checkins for a username as [{ date: "YYYY-MM-DD", activityId }]
export async function getCheckins(username) {
  const collection = await getCheckinsCollection();
  const checkins = await collection
    .find({ username })
    .sort({ created_at: -1 })
    .toArray();

  return checkins.map((checkin) => ({
    date: checkin.date,
    activityId: checkin.activity_id ?? null,
  }));
}

// Create a checkin. Returns null if that activity already has one on that date.
export async function createCheckin(date, username, activityId = null) {
  const collection = await getCheckinsCollection();
  const createdAt = new Date();

  try {
    // Filtering by null also matches documents without the field
    const result = await collection.updateOne(
      { username, date, activity_id: activityId },
      { $setOnInsert: { created_at: createdAt } },
      { upsert: true }
    );
    if (!result.upsertedId) return null;

    return {
      id: result.upsertedId.toString(),
      date,
      username,
      activityId,
      created_at: createdAt,
    };
  } catch (error) {
    if (error.code === DUPLICATE_KEY) return null;
    throw error;
  }
}

// Get activities and goals for a username, with defaults for new users
export async function getSettings(username) {
  const collection = await getSettingsCollection();
  const settings = await collection.findOne({ username });

  return {
    activities: settings?.activities ?? [],
    goals: { ...DEFAULT_GOALS, ...settings?.goals },
  };
}

async function updateSettings(username, fields) {
  const collection = await getSettingsCollection();
  await collection.updateOne({ username }, { $set: fields }, { upsert: true });
}

// Replace the activity list. The array order is the display order.
export async function saveActivities(username, activities) {
  const current = await getSettings(username);
  const availableIds = new Set(current.activities.map(({ id }) => id));

  await updateSettings(username, {
    activities: activities.map(({ id, name, color }) => ({
      // Ids are always generated here; delete() keeps them unique in the list
      id: availableIds.delete(id) ? id : randomUUID(),
      name,
      color,
    })),
  });
}

export async function saveGoals(username, goals) {
  const { activities } = await getSettings(username);
  const byActivity = {};
  for (const { id } of activities) {
    if (Object.hasOwn(goals.byActivity, id)) byActivity[id] = goals.byActivity[id];
  }

  await updateSettings(username, { goals: { ...goals, byActivity } });
}
