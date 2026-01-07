import { sql } from '@vercel/postgres';

// Initialize database schema
export async function initDatabase() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS checkins (
        id SERIAL PRIMARY KEY,
        date DATE NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

// Get all checkins
export async function getCheckins() {
  try {
    const result = await sql`
      SELECT * FROM checkins 
      ORDER BY created_at DESC;
    `;
    return result.rows;
  } catch (error) {
    console.error('Error fetching checkins:', error);
    throw error;
  }
}

// Create a new checkin
export async function createCheckin(date, content) {
  try {
    const result = await sql`
      INSERT INTO checkins (date, content)
      VALUES (${date}, ${content})
      RETURNING *;
    `;
    return result.rows[0];
  } catch (error) {
    console.error('Error creating checkin:', error);
    throw error;
  }
}

