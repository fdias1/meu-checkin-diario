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
    // Create unique index on date to prevent duplicates
    await collection.createIndex({ date: 1 }, { unique: true });
    await collection.createIndex({ created_at: -1 });
    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
}

// Get all checkins (returns array of dates as strings YYYY-MM-DD)
export async function getCheckins() {
  try {
    const collection = await getCollection();
    const checkins = await collection.find({}).sort({ created_at: -1 }).toArray();

    // Return only dates as strings
    return checkins.map((checkin) => checkin.date);
  } catch (error) {
    console.error("Error fetching checkins:", error);
    throw error;
  }
}

// Check if checkin exists for a specific date
export async function checkinExists(date) {
  try {
    const collection = await getCollection();
    const checkin = await collection.findOne({ date: date });
    return checkin !== null;
  } catch (error) {
    console.error("Error checking checkin:", error);
    throw error;
  }
}

// Create a new checkin (only if doesn't exist for that date)
export async function createCheckin(date) {
  try {
    const collection = await getCollection();
    
    // Check if checkin already exists for this date
    const exists = await checkinExists(date);
    if (exists) {
      throw new Error("Check-in already exists for this date");
    }

    const checkin = {
      date: date,
      created_at: new Date(),
    };

    const result = await collection.insertOne(checkin);

    return {
      id: result.insertedId.toString(),
      date: checkin.date,
      created_at: checkin.created_at,
    };
  } catch (error) {
    console.error("Error creating checkin:", error);
    throw error;
  }
}

// Get total count of checkins
export async function getCheckinCount() {
  try {
    const collection = await getCollection();
    return await collection.countDocuments();
  } catch (error) {
    console.error("Error counting checkins:", error);
    throw error;
  }
}
