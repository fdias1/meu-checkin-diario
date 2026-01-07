import clientPromise from "./mongodb";

const DB_NAME = "meu-checkin-diario";
const COLLECTION_NAME = "checkins";

// Get database and collection
async function getCollection() {
  const client = await clientPromise;
  const db = client.db(DB_NAME);
  return db.collection(COLLECTION_NAME);
}

// Initialize database (create indexes if needed)
export async function initDatabase() {
  try {
    const collection = await getCollection();
    // Drop old unique index on date if exists
    try {
      await collection.dropIndex("date_1");
    } catch (e) {
      // Index doesn't exist, that's fine
    }
    // Create unique index on date + username to prevent duplicates per user
    // Use createIndex with unique option, ignore error if already exists
    try {
      await collection.createIndex({ date: 1, username: 1 }, { unique: true });
    } catch (e) {
      // Index might already exist, that's fine
      if (!e.message || !e.message.includes("already exists")) {
        throw e;
      }
    }
    // Create other indexes
    await collection.createIndex({ created_at: -1 });
    await collection.createIndex({ username: 1 });
    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
}

// Get all checkins for a specific username (returns array of dates as strings YYYY-MM-DD)
export async function getCheckins(username) {
  try {
    if (!username) {
      throw new Error("Username is required");
    }
    const collection = await getCollection();
    const checkins = await collection
      .find({ username: username })
      .sort({ created_at: -1 })
      .toArray();

    // Return only dates as strings
    return checkins.map((checkin) => checkin.date);
  } catch (error) {
    console.error("Error fetching checkins:", error);
    throw error;
  }
}

// Check if checkin exists for a specific date and username
export async function checkinExists(date, username) {
  try {
    if (!username) {
      throw new Error("Username is required");
    }
    const collection = await getCollection();
    const checkin = await collection.findOne({ date: date, username: username });
    return checkin !== null;
  } catch (error) {
    console.error("Error checking checkin:", error);
    throw error;
  }
}

// Create a new checkin (only if doesn't exist for that date and username)
export async function createCheckin(date, username) {
  try {
    if (!username) {
      throw new Error("Username is required");
    }
    const collection = await getCollection();

    // Check if checkin already exists for this date and username
    const exists = await checkinExists(date, username);
    if (exists) {
      throw new Error("Check-in already exists for this date");
    }

    const checkin = {
      date: date,
      username: username,
      created_at: new Date(),
    };

    const result = await collection.insertOne(checkin);

    return {
      id: result.insertedId.toString(),
      date: checkin.date,
      username: checkin.username,
      created_at: checkin.created_at,
    };
  } catch (error) {
    console.error("Error creating checkin:", error);
    throw error;
  }
}

// Get total count of checkins for a specific username
export async function getCheckinCount(username) {
  try {
    if (!username) {
      throw new Error("Username is required");
    }
    const collection = await getCollection();
    return await collection.countDocuments({ username: username });
  } catch (error) {
    console.error("Error counting checkins:", error);
    throw error;
  }
}
