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
    // Create index on date for better query performance
    await collection.createIndex({ date: -1 });
    await collection.createIndex({ created_at: -1 });
    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
}

// Get all checkins
export async function getCheckins() {
  try {
    const collection = await getCollection();
    const checkins = await collection.find({}).sort({ created_at: -1 }).toArray();

    // Convert MongoDB _id to id and format dates
    return checkins.map((checkin) => ({
      id: checkin._id.toString(),
      date: checkin.date,
      content: checkin.content,
      created_at: checkin.created_at,
    }));
  } catch (error) {
    console.error("Error fetching checkins:", error);
    throw error;
  }
}

// Create a new checkin
export async function createCheckin(date, content) {
  try {
    const collection = await getCollection();
    const checkin = {
      date: date,
      content: content,
      created_at: new Date(),
    };

    const result = await collection.insertOne(checkin);

    return {
      id: result.insertedId.toString(),
      date: checkin.date,
      content: checkin.content,
      created_at: checkin.created_at,
    };
  } catch (error) {
    console.error("Error creating checkin:", error);
    throw error;
  }
}
